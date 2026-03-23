const express = require('express');
const router = express.Router();
const { getAllUsers, updateUserRole, toggleUserStatus, getSystemStats } = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate, authorize('admin'));

router.get('/stats', getSystemStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/role', updateUserRole);
router.patch('/users/:id/toggle', toggleUserStatus);

module.exports = router;
