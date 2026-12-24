const express = require('express');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');
const { isUserOnline } = require('../utils/onlineTracker');

const router = express.Router();

// List users who joined today (excluding current user in list, but returning total todayCount)
router.get('/today', authMiddleware, async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const todayUsers = await User.find({ joinedAt: { $gte: startOfDay } }).sort({
      joinedAt: -1,
    });

    const users = todayUsers
      .filter((u) => u._id.toString() !== req.user.id)
      .map((u) => u.toPublicJSON(isUserOnline(u._id.toString())));

    return res.json({
      todayCount: todayUsers.length,
      users,
    });
  } catch (err) {
    console.error('Today users error:', err);
    return res.status(500).json({ error: 'Unable to load today users.' });
  }
});

module.exports = router;
