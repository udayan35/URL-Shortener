const Url = require('../models/Url.model');

const getUrlAnalytics = async (req, res) => {
  try {
    const { id } = req.params;
    const { days = 30 } = req.query;

    const url = await Url.findOne({ _id: id, owner: req.user._id });
    if (!url) return res.status(404).json({ success: false, message: 'URL not found' });

    // Build daily clicks for requested range
    const dailyClicks = [];
    for (let i = parseInt(days) - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dailyClicks.push({ date: key, clicks: url.analytics?.dailyClicks?.get?.(key) || 0 });
    }

    // Top referers
    const referers = [];
    if (url.analytics?.referers) {
      for (const [key, val] of url.analytics.referers.entries()) {
        referers.push({ name: key, count: val });
      }
      referers.sort((a, b) => b.count - a.count);
    }

    // Top countries
    const countries = [];
    if (url.analytics?.countries) {
      for (const [key, val] of url.analytics.countries.entries()) {
        countries.push({ name: key, count: val });
      }
      countries.sort((a, b) => b.count - a.count);
    }

    // Browser breakdown
    const browsers = [];
    if (url.analytics?.browsers) {
      for (const [key, val] of url.analytics.browsers.entries()) {
        browsers.push({ name: key, count: val });
      }
    }

    res.json({
      success: true,
      data: {
        url: {
          id: url._id,
          shortCode: url.shortCode,
          shortUrl: `${process.env.BASE_URL}/${url.shortCode}`,
          originalUrl: url.originalUrl,
          title: url.title,
          totalClicks: url.totalClicks,
          createdAt: url.createdAt,
        },
        analytics: {
          dailyClicks,
          devices: url.analytics?.devices || {},
          browsers,
          countries: countries.slice(0, 10),
          referers: referers.slice(0, 10),
        },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch analytics' });
  }
};

const getOverviewAnalytics = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const urls = await Url.find({ owner: req.user._id });

    const totalClicks = urls.reduce((sum, u) => sum + u.totalClicks, 0);

    const dailyClicks = [];
    for (let i = parseInt(days) - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const clicks = urls.reduce((sum, u) => sum + (u.analytics?.dailyClicks?.get?.(key) || 0), 0);
      dailyClicks.push({ date: key, clicks });
    }

    // Aggregate devices across all URLs
    const devices = { desktop: 0, mobile: 0, tablet: 0, unknown: 0 };
    urls.forEach(u => {
      Object.keys(devices).forEach(k => {
        devices[k] += u.analytics?.devices?.[k] || 0;
      });
    });

    // Top links
    const topLinks = [...urls]
      .sort((a, b) => b.totalClicks - a.totalClicks)
      .slice(0, 5)
      .map(u => ({
        id: u._id,
        shortCode: u.shortCode,
        title: u.title || u.originalUrl,
        totalClicks: u.totalClicks,
      }));

    res.json({
      success: true,
      data: {
        summary: {
          totalLinks: urls.length,
          totalClicks,
          activeLinks: urls.filter(u => u.isActive).length,
        },
        dailyClicks,
        devices,
        topLinks,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch analytics' });
  }
};

module.exports = { getUrlAnalytics, getOverviewAnalytics };
