const express = require('express');
const router = express.Router();
const { getUrlAnalytics, getOverviewAnalytics } = require('../controllers/analytics.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);
router.get('/overview', getOverviewAnalytics);
router.get('/url/:id', getUrlAnalytics);

module.exports = router;
