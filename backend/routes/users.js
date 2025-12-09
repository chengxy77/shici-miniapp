const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const User = require('../models/User');

// 获取用户信息
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.getUserById(req.user.userId);
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取用户信息失败'
    });
  }
});

// 获取排行榜
router.get('/leaderboard', async (req, res) => {
  try {
    const { type = 'points', limit = 10 } = req.query;
    const leaderboard = await User.getLeaderboard(type, parseInt(limit));
    res.json({
      success: true,
      data: leaderboard
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取排行榜失败'
    });
  }
});

module.exports = router;