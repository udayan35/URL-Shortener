const express = require('express');
const router = express.Router();
const { redirect } = require('../controllers/redirect.controller');

router.get('/:shortCode([a-zA-Z0-9_-]{3,20})', redirect);

module.exports = router;
