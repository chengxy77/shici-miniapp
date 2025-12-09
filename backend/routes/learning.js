const express = require('express');
const router = express.Router();
const LearningController = require('../controllers/learningController');
const { auth } = require('../middleware/auth');

// 开始学习（需要登录）
router.post('/start', auth, LearningController.startLearning);

// 更新学习进度（需要登录）
router.put('/progress', auth, LearningController.updateProgress);

// 获取学习记录（需要登录）
router.get('/record/:poemId', auth, LearningController.getLearningRecord);

// 获取用户学习统计（开发阶段临时允许无需登录）
router.get('/stats', LearningController.getUserStats);

// 获取学习历史（需要登录）
router.get('/history', auth, LearningController.getLearningHistory);

// 获取复习推荐（需要登录）
router.get('/review', auth, LearningController.getReviewRecommendations);

// 完成学习（需要登录）
router.post('/complete', auth, LearningController.completeLearning);

module.exports = router;