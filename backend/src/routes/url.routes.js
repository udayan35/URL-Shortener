const express = require('express');
const router = express.Router();
const { createUrl, getMyUrls, getUrl, updateUrl, deleteUrl, getDashboardStats } = require('../controllers/url.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validateCreateUrl, validateUpdateUrl } = require('../middleware/validate.middleware');

router.use(authenticate);

router.get('/stats/dashboard', getDashboardStats);
router.get('/', getMyUrls);
router.post('/', validateCreateUrl, createUrl);
router.get('/:id', getUrl);
router.put('/:id', validateUpdateUrl, updateUrl);
router.delete('/:id', deleteUrl);

module.exports = router;
