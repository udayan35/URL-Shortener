const Url = require('../models/Url.model');
const { parseUserAgent } = require('../utils/deviceDetect');
const logger = require('../utils/logger');

const redirect = async (req, res) => {
  try {
    const { shortCode } = req.params;
    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({ success: false, message: 'Short URL not found' });
    }

    // Check if URL is active
    if (!url.isActive) {
      return res.status(410).json({ success: false, message: 'This link has been deactivated' });
    }

    // Check expiry
    if (url.expiresAt && url.expiresAt < new Date()) {
      return res.status(410).json({ success: false, message: 'This link has expired' });
    }

    // Check click limit
    if (url.maxClicks && url.totalClicks >= url.maxClicks) {
      return res.status(410).json({ success: false, message: 'Click limit reached for this link' });
    }

    // Record click analytics asynchronously (don't block redirect)
    const userAgent = req.headers['user-agent'] || '';
    const { device, browser, os } = parseUserAgent(userAgent);
    const referer = req.headers['referer'] || req.headers['referrer'] || 'Direct';
    const ip = req.ip || req.connection?.remoteAddress || 'Unknown';

    setImmediate(async () => {
      try {
        await url.recordClick({
          ip: ip.replace(/^::ffff:/, ''),
          userAgent,
          referer,
          device,
          browser,
          os,
          country: req.headers['cf-ipcountry'] || 'Unknown', // Works with Cloudflare
        });
      } catch (err) {
        logger.error('Failed to record click:', err.message);
      }
    });

    logger.info(`Redirect: ${shortCode} → ${url.originalUrl}`);
    res.redirect(301, url.originalUrl);
  } catch (err) {
    logger.error('Redirect error:', err);
    res.status(500).json({ success: false, message: 'Redirect failed' });
  }
};

module.exports = { redirect };
