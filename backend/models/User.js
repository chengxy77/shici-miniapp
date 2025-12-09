const { query, redisOps } = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

class User {
  // 用户登录（微信授权）
  static async wxLogin(wxUserInfo) {
    const { openid, unionid, nickname, avatarUrl } = wxUserInfo;

    try {
      // 查找用户是否存在
      const existingUsers = await query(
        'SELECT * FROM users WHERE wx_openid = ?',
        [openid]
      );

      let user;
      if (existingUsers.length > 0) {
        // 用户存在，更新信息
        user = existingUsers[0];
        await query(
          'UPDATE users SET nickname = ?, avatar_url = ?, updated_at = NOW() WHERE id = ?',
          [nickname, avatarUrl, user.id]
        );
        user.nickname = nickname;
        user.avatar_url = avatarUrl;
      } else {
        // 新用户注册
        const insertResult = await query(
          'INSERT INTO users (wx_openid, wx_unionid, nickname, avatar_url, role) VALUES (?, ?, ?, ?, ?)',
          [openid, unionid || null, nickname, avatarUrl, 'student']
        );

        user = {
          id: insertResult.insertId,
          wx_openid: openid,
          wx_unionid: unionid,
          nickname,
          avatar_url: avatarUrl,
          role: 'student',
          total_points: 0,
          parent_id: null
        };
      }

      // 生成JWT token
      const token = jwt.sign(
        {
          userId: user.id,
          openid: user.wx_openid,
          role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      // 缓存用户信息到Redis
      await redisOps.set(`user:${user.id}`, user, 3600); // 1小时缓存

      return {
        token,
        user: {
          id: user.id,
          nickname: user.nickname,
          avatar_url: user.avatar_url,
          role: user.role,
          total_points: user.total_points,
          parent_id: user.parent_id
        }
      };
    } catch (error) {
      logger.error('用户登录失败:', error);
      throw new Error('用户登录失败');
    }
  }

  // 手机号绑定（家长账号）
  static async bindPhone(userId, phone) {
    try {
      await query(
        'UPDATE users SET phone = ?, role = ? WHERE id = ?',
        [phone, 'parent', userId]
      );

      // 清除缓存
      await redisOps.del(`user:${userId}`);

      return true;
    } catch (error) {
      logger.error('手机号绑定失败:', error);
      throw new Error('手机号绑定失败');
    }
  }

  // 创建孩子账号
  static async createChildAccount(parentId, childInfo) {
    const { nickname, avatarUrl } = childInfo;

    try {
      // 生成唯一的openid（临时方案）
      const tempOpenid = `child_${parentId}_${Date.now()}`;

      const insertResult = await query(
        'INSERT INTO users (wx_openid, nickname, avatar_url, role, parent_id) VALUES (?, ?, ?, ?, ?)',
        [tempOpenid, nickname, avatarUrl, 'student', parentId]
      );

      return {
        id: insertResult.insertId,
        nickname,
        avatar_url: avatarUrl,
        role: 'student',
        parent_id: parentId
      };
    } catch (error) {
      logger.error('创建孩子账号失败:', error);
      throw new Error('创建孩子账号失败');
    }
  }

  // 获取用户信息
  static async getUserById(userId) {
    try {
      // 先从Redis缓存获取
      const cachedUser = await redisOps.get(`user:${userId}`);
      if (cachedUser) {
        return cachedUser;
      }

      // 从数据库获取
      const users = await query(
        'SELECT id, wx_openid, wx_unionid, nickname, avatar_url, phone, role, parent_id, total_points, created_at FROM users WHERE id = ?',
        [userId]
      );

      if (users.length === 0) {
        return null;
      }

      const user = users[0];

      // 缓存到Redis
      await redisOps.set(`user:${userId}`, user, 3600);

      return user;
    } catch (error) {
      logger.error('获取用户信息失败:', error);
      throw new Error('获取用户信息失败');
    }
  }

  // 获取家长的孩子列表
  static async getChildren(parentId) {
    try {
      const children = await query(
        'SELECT id, nickname, avatar_url, total_points, created_at FROM users WHERE parent_id = ? AND role = ?',
        [parentId, 'student']
      );

      // 为每个孩子获取学习统计
      for (let child of children) {
        const stats = await query(
          'SELECT COUNT(*) as total_poems, SUM(completion_rate) as avg_progress FROM learning_records WHERE user_id = ?',
          [child.id]
        );

        child.total_poems = stats[0].total_poems || 0;
        child.avg_progress = stats[0].avg_progress ? Math.round(stats[0].avg_progress / stats[0].total_poems) : 0;
      }

      return children;
    } catch (error) {
      logger.error('获取孩子列表失败:', error);
      throw new Error('获取孩子列表失败');
    }
  }

  // 更新用户积分
  static async updatePoints(userId, points) {
    try {
      await query(
        'UPDATE users SET total_points = total_points + ? WHERE id = ?',
        [points, userId]
      );

      // 清除缓存
      await redisOps.del(`user:${userId}`);

      return true;
    } catch (error) {
      logger.error('更新积分失败:', error);
      throw new Error('更新积分失败');
    }
  }

  // 获取用户排行榜
  static async getLeaderboard(type = 'points', limit = 10) {
    try {
      let orderField = 'total_points';
      if (type === 'poems') {
        orderField = 'study_count';
      }

      // 确保limit是整数
      const limitNum = parseInt(limit) || 10;

      const users = await query(
        `SELECT id, nickname, avatar_url, ${orderField} as score
         FROM users
         WHERE role = 'student'
         ORDER BY ${orderField} DESC
         LIMIT ${limitNum}`
      );

      return users;
    } catch (error) {
      logger.error('获取排行榜失败:', error);
      throw new Error('获取排行榜失败');
    }
  }
}

module.exports = User;