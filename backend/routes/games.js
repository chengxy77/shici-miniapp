const express = require('express');
const router = express.Router();
const { auth, optionalAuth } = require('../middleware/auth');
const { pool } = require('../config/database');

// 游戏相关路由（简单版本）
router.post('/play', auth, (req, res) => {
  res.json({
    success: true,
    message: '游戏功能开发中'
  });
});

// 获取用户游戏统计
router.get('/user-stats', optionalAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    const includeAchievements = req.query.include_achievements === 'true';

    // 如果没有用户ID，返回默认统计数据
    if (!userId) {
      return res.json({
        success: true,
        data: {
          totalGames: 0,
          totalPoints: 0,
          achievements: 0
        }
      });
    }

    // 获取用户游戏统计
    const [gameStats] = await pool.execute(
      `SELECT
        COUNT(*) as totalGames,
        COALESCE(SUM(score), 0) as totalPoints,
        COUNT(DISTINCT game_type) as gamesPlayed
       FROM game_records
       WHERE user_id = ?`,
      [userId]
    );

    // 获取成就数量
    let achievements = 0;
    if (includeAchievements) {
      const [achievementResult] = await pool.execute(
        'SELECT COUNT(*) as count FROM user_achievements WHERE user_id = ?',
        [userId]
      );
      achievements = achievementResult[0].count;
    }

    res.json({
      success: true,
      data: {
        totalGames: gameStats[0].totalGames || 0,
        totalPoints: gameStats[0].totalPoints || 0,
        achievements: achievements
      }
    });
  } catch (error) {
    console.error('获取用户游戏统计失败:', error);
    res.status(500).json({
      success: false,
      message: '获取用户游戏统计失败'
    });
  }
});

// 获取游戏统计
router.get('/game-stats', async (req, res) => {
  try {
    // 返回默认游戏统计数据
    const gameStats = {
      poetryLink: {
        highScore: 0,
        playCount: 0
      },
      poetryBattle: {
        totalBattles: 0,
        wins: 0,
        winRate: 0
      },
      poetryFill: {
        totalQuestions: 0,
        correctAnswers: 0,
        accuracy: 0
      },
      poetryDrop: {
        highScore: 0,
        playCount: 0
      }
    };

    res.json({
      success: true,
      data: gameStats
    });
  } catch (error) {
    console.error('获取游戏统计失败:', error);
    res.status(500).json({
      success: false,
      message: '获取游戏统计失败'
    });
  }
});

// 记录游戏访问
router.post('/record-access', optionalAuth, async (req, res) => {
  try {
    const { game_type } = req.body;
    const userId = req.user?.id;

    // 这里可以记录游戏访问日志
    console.log('游戏访问记录:', { game_type, userId, timestamp: new Date() });

    res.json({
      success: true,
      message: '访问记录成功'
    });
  } catch (error) {
    console.error('记录游戏访问失败:', error);
    res.status(500).json({
      success: false,
      message: '记录游戏访问失败'
    });
  }
});

module.exports = router;