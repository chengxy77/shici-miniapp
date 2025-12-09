const { query, redisOps } = require('../config/database');
const logger = require('../utils/logger');
const User = require('./User');

class Learning {
  // 开始学习诗词
  static async startLearning(userId, poemId) {
    try {
      // 检查是否已有学习记录
      const existingRecords = await query(
        'SELECT * FROM learning_records WHERE user_id = ? AND poem_id = ?',
        [userId, poemId]
      );

      if (existingRecords.length > 0) {
        // 更新学习时间
        await query(
          'UPDATE learning_records SET last_study_time = NOW(), updated_at = NOW() WHERE user_id = ? AND poem_id = ?',
          [userId, poemId]
        );

        return existingRecords[0];
      } else {
        // 创建新的学习记录
        const result = await query(`
          INSERT INTO learning_records (user_id, poem_id, current_stage, completion_rate, study_duration, last_study_time)
          VALUES (?, ?, 'listen', 0, 0, NOW())
        `, [userId, poemId]);

        return {
          id: result.insertId,
          user_id: userId,
          poem_id: poemId,
          current_stage: 'listen',
          completion_rate: 0,
          study_duration: 0
        };
      }
    } catch (error) {
      logger.error('开始学习失败:', error);
      throw new Error('开始学习失败');
    }
  }

  // 更新学习进度
  static async updateProgress(userId, poemId, progressData) {
    const { stage, completionRate, studyDuration } = progressData;

    try {
      await query(`
        UPDATE learning_records
        SET current_stage = ?, completion_rate = ?, study_duration = study_duration + ?, last_study_time = NOW(), updated_at = NOW()
        WHERE user_id = ? AND poem_id = ?
      `, [stage, completionRate, studyDuration, userId, poemId]);

      // 如果学习完成，给予积分奖励
      if (stage === 'completed' && completionRate >= 100) {
        await User.updatePoints(userId, 10); // 10积分奖励
      }

      return true;
    } catch (error) {
      logger.error('更新学习进度失败:', error);
      throw new Error('更新学习进度失败');
    }
  }

  // 获取学习记录
  static async getLearningRecord(userId, poemId) {
    try {
      const records = await query(
        'SELECT * FROM learning_records WHERE user_id = ? AND poem_id = ?',
        [userId, poemId]
      );

      return records.length > 0 ? records[0] : null;
    } catch (error) {
      logger.error('获取学习记录失败:', error);
      throw new Error('获取学习记录失败');
    }
  }

  // 获取用户学习统计
  static async getUserStats(userId) {
    try {
      const cacheKey = `user_stats:${userId}`;
      const cached = await redisOps.get(cacheKey);
      if (cached) {
        return cached;
      }

      // 总体统计
      const overallStats = await query(`
        SELECT
          COUNT(*) as total_poems,
          SUM(completion_rate) as total_progress,
          SUM(study_duration) as total_duration,
          COUNT(CASE WHEN current_stage = 'completed' THEN 1 END) as completed_poems
        FROM learning_records
        WHERE user_id = ?
      `, [userId]);

      // 今日学习统计
      const todayStats = await query(`
        SELECT
          COUNT(*) as today_poems,
          SUM(study_duration) as today_duration
        FROM learning_records
        WHERE user_id = ? AND DATE(last_study_time) = CURDATE()
      `, [userId]);

      // 连续学习天数
      const streakResult = await query(`
        SELECT COUNT(DISTINCT DATE(last_study_time)) as streak_days
        FROM learning_records
        WHERE user_id = ? AND last_study_time >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      `, [userId]);

      const stats = {
        total_poems: overallStats[0].total_poems || 0,
        completed_poems: overallStats[0].completed_poems || 0,
        avg_progress: overallStats[0].total_poems > 0 ?
          Math.round(overallStats[0].total_progress / overallStats[0].total_poems) : 0,
        total_duration: overallStats[0].total_duration || 0,
        today_poems: todayStats[0].today_poems || 0,
        today_duration: todayStats[0].today_duration || 0,
        streak_days: streakResult[0].streak_days || 0
      };

      // 缓存1小时
      await redisOps.set(cacheKey, stats, 3600);

      return stats;
    } catch (error) {
      logger.error('获取学习统计失败:', error);
      throw new Error('获取学习统计失败');
    }
  }

  // 获取学习历史
  static async getLearningHistory(userId, page = 1, limit = 20) {
    try {
      const offset = (page - 1) * limit;

      const history = await query(`
        SELECT
          lr.*,
          p.title,
          p.author_name,
          d.name as dynasty_name
        FROM learning_records lr
        JOIN poems p ON lr.poem_id = p.id
        LEFT JOIN dynasties d ON p.dynasty_id = d.id
        WHERE lr.user_id = ?
        ORDER BY lr.last_study_time DESC
        LIMIT ? OFFSET ?
      `, [userId, limit, offset]);

      const countResult = await query(
        'SELECT COUNT(*) as total FROM learning_records WHERE user_id = ?',
        [userId]
      );

      return {
        history,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: countResult[0].total,
          pages: Math.ceil(countResult[0].total / limit)
        }
      };
    } catch (error) {
      logger.error('获取学习历史失败:', error);
      throw new Error('获取学习历史失败');
    }
  }

  // 获取推荐复习内容
  static async getReviewRecommendations(userId, limit = 5) {
    try {
      // 获取学习完成但需要复习的诗词
      const reviews = await query(`
        SELECT
          p.id,
          p.title,
          p.author_name,
          lr.completion_rate,
          lr.last_study_time,
          DATEDIFF(NOW(), lr.last_study_time) as days_since_study,
          d.name as dynasty_name
        FROM learning_records lr
        JOIN poems p ON lr.poem_id = p.id
        LEFT JOIN dynasties d ON p.dynasty_id = d.id
        WHERE lr.user_id = ? AND lr.current_stage = 'completed'
        ORDER BY days_since_study ASC, lr.completion_rate DESC
        LIMIT ?
      `, [userId, limit]);

      return reviews;
    } catch (error) {
      logger.error('获取复习推荐失败:', error);
      throw new Error('获取复习推荐失败');
    }
  }

  // 获取家长监督数据
  static async getParentReport(childId, days = 7) {
    try {
      // 学习时间分布
      const timeStats = await query(`
        SELECT
          DATE(last_study_time) as date,
          COUNT(*) as poems_count,
          SUM(study_duration) as total_duration
        FROM learning_records
        WHERE user_id = ? AND last_study_time >= DATE_SUB(NOW(), INTERVAL ? DAY)
        GROUP BY DATE(last_study_time)
        ORDER BY date DESC
      `, [childId, days]);

      // 学习进度分布
      const progressStats = await query(`
        SELECT
          current_stage,
          COUNT(*) as count,
          AVG(completion_rate) as avg_completion
        FROM learning_records
        WHERE user_id = ? AND last_study_time >= DATE_SUB(NOW(), INTERVAL ? DAY)
        GROUP BY current_stage
      `, [childId, days]);

      // 掌握度最高的主题
      const topTopics = await query(`
        SELECT
          d.name as dynasty_name,
          COUNT(*) as poem_count,
          AVG(lr.completion_rate) as avg_progress
        FROM learning_records lr
        JOIN poems p ON lr.poem_id = p.id
        LEFT JOIN dynasties d ON p.dynasty_id = d.id
        WHERE lr.user_id = ? AND lr.completion_rate > 80
        GROUP BY d.id, d.name
        HAVING poem_count >= 3
        ORDER BY avg_progress DESC
        LIMIT 5
      `, [childId]);

      return {
        timeStats,
        progressStats,
        topTopics
      };
    } catch (error) {
      logger.error('获取家长报告失败:', error);
      throw new Error('获取家长报告失败');
    }
  }
}

module.exports = Learning;