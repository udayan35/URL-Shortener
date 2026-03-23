const mongoose = require('mongoose');

const clickSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  ip: String,
  userAgent: String,
  referer: String,
  country: String,
  city: String,
  device: { type: String, enum: ['desktop', 'mobile', 'tablet', 'unknown'], default: 'unknown' },
  browser: String,
  os: String,
}, { _id: false });

const urlSchema = new mongoose.Schema({
  originalUrl: {
    type: String,
    required: [true, 'Original URL is required'],
    trim: true,
    maxlength: [2048, 'URL too long'],
  },
  shortCode: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: [3, 'Short code must be at least 3 characters'],
    maxlength: [20, 'Short code cannot exceed 20 characters'],
    match: [/^[a-zA-Z0-9_-]+$/, 'Short code can only contain letters, numbers, hyphens, and underscores'],
  },
  customAlias: {
    type: String,
    sparse: true,
    trim: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters'],
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: 30,
  }],
  isActive: { type: Boolean, default: true },
  isPasswordProtected: { type: Boolean, default: false },
  password: { type: String, select: false },
  expiresAt: { type: Date, default: null },
  maxClicks: { type: Number, default: null },
  totalClicks: { type: Number, default: 0 },
  uniqueClicks: { type: Number, default: 0 },
  clicks: [clickSchema],
  // Aggregated analytics
  analytics: {
    devices: {
      desktop: { type: Number, default: 0 },
      mobile: { type: Number, default: 0 },
      tablet: { type: Number, default: 0 },
      unknown: { type: Number, default: 0 },
    },
    browsers: { type: Map, of: Number, default: {} },
    countries: { type: Map, of: Number, default: {} },
    referers: { type: Map, of: Number, default: {} },
    dailyClicks: { type: Map, of: Number, default: {} },
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

// ─── Indexes ───────────────────────────────────────────────────────────────────
urlSchema.index({ shortCode: 1 });
urlSchema.index({ owner: 1, createdAt: -1 });
urlSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, sparse: true });
urlSchema.index({ tags: 1 });

// ─── Virtuals ──────────────────────────────────────────────────────────────────
urlSchema.virtual('shortUrl').get(function () {
  return `${process.env.BASE_URL}/${this.shortCode}`;
});

urlSchema.virtual('isExpired').get(function () {
  return this.expiresAt && this.expiresAt < new Date();
});

urlSchema.virtual('isClickLimitReached').get(function () {
  return this.maxClicks && this.totalClicks >= this.maxClicks;
});

// ─── Methods ───────────────────────────────────────────────────────────────────
urlSchema.methods.recordClick = async function (clickData) {
  const today = new Date().toISOString().split('T')[0];
  
  this.totalClicks += 1;
  this.clicks.push(clickData);

  // Update aggregated analytics
  const device = clickData.device || 'unknown';
  this.analytics.devices[device] = (this.analytics.devices[device] || 0) + 1;
  
  if (clickData.browser) {
    const browsers = this.analytics.browsers;
    browsers.set(clickData.browser, (browsers.get(clickData.browser) || 0) + 1);
    this.markModified('analytics.browsers');
  }

  if (clickData.country) {
    const countries = this.analytics.countries;
    countries.set(clickData.country, (countries.get(clickData.country) || 0) + 1);
    this.markModified('analytics.countries');
  }

  if (clickData.referer) {
    const referers = this.analytics.referers;
    referers.set(clickData.referer, (referers.get(clickData.referer) || 0) + 1);
    this.markModified('analytics.referers');
  }

  const daily = this.analytics.dailyClicks;
  daily.set(today, (daily.get(today) || 0) + 1);
  this.markModified('analytics.dailyClicks');

  // Keep only last 1000 click records for storage efficiency
  if (this.clicks.length > 1000) {
    this.clicks = this.clicks.slice(-1000);
  }

  return this.save();
};

module.exports = mongoose.model('Url', urlSchema);
