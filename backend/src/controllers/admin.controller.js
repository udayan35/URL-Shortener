const User = require('../models/User.model');
const Url = require('../models/Url.model');

const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = {};
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    if (role) query.role = role;

    const [users, total] = await Promise.all([
      User.find(query).select('-password -refreshTokens').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      User.countDocuments(query),
    ]);

    res.json({ success: true, data: { users, pagination: { total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) } } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'moderator', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot change your own role' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password -refreshTokens');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'Role updated', data: { user } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update role' });
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot deactivate yourself' });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, data: { isActive: user.isActive } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to toggle user status' });
  }
};

const getSystemStats = async (req, res) => {
  try {
    const [totalUsers, totalUrls, totalClicks] = await Promise.all([
      User.countDocuments(),
      Url.countDocuments(),
      Url.aggregate([{ $group: { _id: null, total: { $sum: '$totalClicks' } } }]),
    ]);
    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalUrls,
          totalClicks: totalClicks[0]?.total || 0,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch system stats' });
  }
};

module.exports = { getAllUsers, updateUserRole, toggleUserStatus, getSystemStats };
