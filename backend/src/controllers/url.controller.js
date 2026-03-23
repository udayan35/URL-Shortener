const { customAlphabet } = require('nanoid');
const Url = require('../models/Url.model');
const logger = require('../utils/logger');

const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 7);

// ─── Create Short URL ─────────────────────────────────────────────────────────
const createUrl = async (req, res) => {
  try {
    const { originalUrl, customAlias, title, tags, expiresAt, maxClicks } = req.body;

    let shortCode = customAlias;

    if (shortCode) {
      const existing = await Url.findOne({ shortCode });
      if (existing) {
        return res.status(409).json({ success: false, message: 'This custom alias is already taken' });
      }
    } else {
      // Generate unique shortCode
      let attempts = 0;
      do {
        shortCode = nanoid();
        attempts++;
        if (attempts > 10) return res.status(500).json({ success: false, message: 'Could not generate unique code' });
      } while (await Url.findOne({ shortCode }));
    }

    const url = await Url.create({
      originalUrl,
      shortCode,
      customAlias: customAlias || undefined,
      owner: req.user._id,
      title: title || '',
      tags: tags || [],
      expiresAt: expiresAt || null,
      maxClicks: maxClicks || null,
    });

    logger.info(`URL created: ${shortCode} by user ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Short URL created successfully',
      data: {
        url: {
          id: url._id,
          originalUrl: url.originalUrl,
          shortCode: url.shortCode,
          shortUrl: `${process.env.BASE_URL}/${url.shortCode}`,
          title: url.title,
          tags: url.tags,
          totalClicks: url.totalClicks,
          isActive: url.isActive,
          expiresAt: url.expiresAt,
          maxClicks: url.maxClicks,
          createdAt: url.createdAt,
        },
      },
    });
  } catch (err) {
    logger.error('Create URL error:', err);
    res.status(500).json({ success: false, message: 'Failed to create short URL' });
  }
};

// ─── Get All URLs for User ─────────────────────────────────────────────────────
const getMyUrls = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, tag, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { owner: req.user._id };

    if (search) {
      query.$or = [
        { originalUrl: { $regex: search, $options: 'i' } },
        { shortCode: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
      ];
    }
    if (tag) query.tags = tag;
    if (status === 'active') query.isActive = true;
    if (status === 'paused') query.isActive = false;

    const [urls, total] = await Promise.all([
      Url.find(query)
        .select('-clicks -analytics')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Url.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        urls: urls.map(u => ({
          id: u._id,
          originalUrl: u.originalUrl,
          shortCode: u.shortCode,
          shortUrl: `${process.env.BASE_URL}/${u.shortCode}`,
          title: u.title,
          tags: u.tags,
          totalClicks: u.totalClicks,
          isActive: u.isActive,
          expiresAt: u.expiresAt,
          maxClicks: u.maxClicks,
          createdAt: u.createdAt,
        })),
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (err) {
    logger.error('Get URLs error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch URLs' });
  }
};

// ─── Get Single URL ───────────────────────────────────────────────────────────
const getUrl = async (req, res) => {
  try {
    const url = await Url.findOne({ _id: req.params.id, owner: req.user._id });
    if (!url) return res.status(404).json({ success: false, message: 'URL not found' });

    res.json({ success: true, data: { url } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch URL' });
  }
};

// ─── Update URL ───────────────────────────────────────────────────────────────
const updateUrl = async (req, res) => {
  try {
    const { title, tags, isActive, expiresAt, maxClicks } = req.body;
    const url = await Url.findOne({ _id: req.params.id, owner: req.user._id });
    if (!url) return res.status(404).json({ success: false, message: 'URL not found' });

    if (title !== undefined) url.title = title;
    if (tags !== undefined) url.tags = tags;
    if (isActive !== undefined) url.isActive = isActive;
    if (expiresAt !== undefined) url.expiresAt = expiresAt;
    if (maxClicks !== undefined) url.maxClicks = maxClicks;

    await url.save();

    res.json({ success: true, message: 'URL updated', data: { url } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update URL' });
  }
};

// ─── Delete URL ───────────────────────────────────────────────────────────────
const deleteUrl = async (req, res) => {
  try {
    const url = await Url.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!url) return res.status(404).json({ success: false, message: 'URL not found' });

    logger.info(`URL deleted: ${url.shortCode} by ${req.user.email}`);
    res.json({ success: true, message: 'URL deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete URL' });
  }
};

// ─── Get Dashboard Stats ──────────────────────────────────────────────────────
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const [totalLinks, urls] = await Promise.all([
      Url.countDocuments({ owner: userId }),
      Url.find({ owner: userId }).select('totalClicks createdAt isActive analytics'),
    ]);

    const totalClicks = urls.reduce((sum, u) => sum + u.totalClicks, 0);
    const activeLinks = urls.filter(u => u.isActive).length;

    // Last 7 days clicks
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const dayClicks = urls.reduce((sum, u) => sum + (u.analytics?.dailyClicks?.get?.(key) || 0), 0);
      last7Days.push({ date: key, clicks: dayClicks });
    }

    res.json({
      success: true,
      data: {
        stats: { totalLinks, totalClicks, activeLinks, last7Days },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch stats' });
  }
};

module.exports = { createUrl, getMyUrls, getUrl, updateUrl, deleteUrl, getDashboardStats };
