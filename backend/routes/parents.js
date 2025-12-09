const express = require('express');
const router = express.Router();
const { auth, parentOnly } = require('../middleware/auth');
const User = require('../models/User');
const Learning = require('../models/Learning');

// 获取孩子列表
router.get('/children', auth, parentOnly, async (req, res) => {
  try {
    const children = await User.getChildren(req.user.userId);
    res.json({
      success: true,
      data: children
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取孩子列表失败'
    });
  }
});

// 创建孩子账号
router.post('/children', auth, parentOnly, async (req, res) => {
  try {
    const { nickname, avatarUrl } = req.body;
    const child = await User.createChildAccount(req.user.userId, { nickname, avatarUrl });
    res.json({
      success: true,
      data: child,
      message: '孩子账号创建成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '创建孩子账号失败'
    });
  }
});

// 获取孩子学习报告
router.get('/report/:childId', auth, parentOnly, async (req, res) => {
  try {
    const { childId } = req.params;
    const { days = 7 } = req.query;
    const report = await Learning.getParentReport(parseInt(childId), parseInt(days));
    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取学习报告失败'
    });
  }
});

module.exports = router;