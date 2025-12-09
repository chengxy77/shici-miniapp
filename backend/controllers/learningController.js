const Learning = require('../models/Learning');
const logger = require('../utils/logger');

class LearningController {
  // 开始学习
  static async startLearning(req, res) {
    try {
      const userId = req.user.userId;
      const { poemId } = req.body;

      if (!poemId || isNaN(poemId)) {
        return res.status(400).json({
          success: false,
          message: '诗词ID无效'
        });
      }

      const record = await Learning.startLearning(userId, parseInt(poemId));

      res.json({
        success: true,
        message: '开始学习成功',
        data: record
      });
    } catch (error) {
      logger.error('开始学习失败:', error);
      res.status(500).json({
        success: false,
        message: '开始学习失败',
        error: error.message
      });
    }
  }

  // 更新学习进度
  static async updateProgress(req, res) {
    try {
      const userId = req.user.userId;
      const { poemId, stage, completionRate, studyDuration } = req.body;

      if (!poemId || isNaN(poemId)) {
        return res.status(400).json({
          success: false,
          message: '诗词ID无效'
        });
      }

      const progressData = {
        stage,
        completionRate: completionRate || 0,
        studyDuration: studyDuration || 0
      };

      await Learning.updateProgress(userId, parseInt(poemId), progressData);

      res.json({
        success: true,
        message: '进度更新成功'
      });
    } catch (error) {
      logger.error('更新学习进度失败:', error);
      res.status(500).json({
        success: false,
        message: '更新学习进度失败',
        error: error.message
      });
    }
  }

  // 获取学习记录
  static async getLearningRecord(req, res) {
    try {
      const userId = req.user.userId;
      const { poemId } = req.params;

      if (!poemId || isNaN(poemId)) {
        return res.status(400).json({
          success: false,
          message: '诗词ID无效'
        });
      }

      const record = await Learning.getLearningRecord(userId, parseInt(poemId));

      res.json({
        success: true,
        data: record
      });
    } catch (error) {
      logger.error('获取学习记录失败:', error);
      res.status(500).json({
        success: false,
        message: '获取学习记录失败',
        error: error.message
      });
    }
  }

  // 获取用户学习统计
  static async getUserStats(req, res) {
    try {
      // 开发阶段：如果没有用户登录，返回默认统计数据
      if (!req.user || !req.user.userId) {
        return res.json({
          success: true,
          data: {
            totalPoems: 0,
            completedPoems: 0,
            studyDays: 0,
            totalStudyTime: 0,
            averageScore: 0,
            recentProgress: []
          }
        });
      }

      const userId = req.user.userId;
      const stats = await Learning.getUserStats(userId);

      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      logger.error('获取学习统计失败:', error);
      res.status(500).json({
        success: false,
        message: '获取学习统计失败',
        error: error.message
      });
    }
  }

  // 获取学习历史
  static async getLearningHistory(req, res) {
    try {
      const userId = req.user.userId;
      const { page = 1, limit = 20 } = req.query;

      const result = await Learning.getLearningHistory(userId, parseInt(page), parseInt(limit));

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('获取学习历史失败:', error);
      res.status(500).json({
        success: false,
        message: '获取学习历史失败',
        error: error.message
      });
    }
  }

  // 获取复习推荐
  static async getReviewRecommendations(req, res) {
    try {
      const userId = req.user.userId;
      const { limit = 5 } = req.query;

      const recommendations = await Learning.getReviewRecommendations(userId, parseInt(limit));

      res.json({
        success: true,
        data: recommendations
      });
    } catch (error) {
      logger.error('获取复习推荐失败:', error);
      res.status(500).json({
        success: false,
        message: '获取复习推荐失败',
        error: error.message
      });
    }
  }

  // 完成学习
  static async completeLearning(req, res) {
    try {
      const userId = req.user.userId;
      const { poemId } = req.body;

      if (!poemId || isNaN(poemId)) {
        return res.status(400).json({
          success: false,
          message: '诗词ID无效'
        });
      }

      // 标记学习完成
      await Learning.updateProgress(userId, parseInt(poemId), {
        stage: 'completed',
        completionRate: 100,
        studyDuration: 0
      });

      res.json({
        success: true,
        message: '学习完成'
      });
    } catch (error) {
      logger.error('完成学习失败:', error);
      res.status(500).json({
        success: false,
        message: '完成学习失败',
        error: error.message
      });
    }
  }
}

module.exports = LearningController;