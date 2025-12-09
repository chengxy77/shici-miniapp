/**
 * 用户服务层
 * 符合微信小程序开发规范
 */
const User = require('../models/User');
const { redisOps } = require('../config/database');
const logger = require('../utils/logger');

class UserService {
  /**
   * 获取用户信息
   * @param {number} userId 用户ID
   * @returns {Promise<object|null>} 用户信息
   */
  async getUserById(userId) {
    try {
      // 先从缓存获取
      const cacheKey = `user:profile:${userId}`;
      let user = await redisOps.get(cacheKey);

      if (user) {
        return user;
      }

      // 缓存未命中，从数据库获取
      user = await User.findById(userId);
      if (user) {
        // 缓存用户信息（5分钟）
        await redisOps.setex(cacheKey, 300, this.sanitizeUserData(user));
      }

      return user;
    } catch (error) {
      logger.error('获取用户信息失败', { userId, error: error.message });
      throw new Error('获取用户信息失败');
    }
  }

  /**
   * 更新用户信息
   * @param {number} userId 用户ID
   * @param {object} updateData 更新数据
   * @returns {Promise<object>} 更新后的用户信息
   */
  async updateUser(userId, updateData) {
    try {
      // 移除不允许更新的字段
      const { id, wx_openid, created_at, ...allowedUpdateData } = updateData;

      const updatedUser = await User.update(userId, allowedUpdateData);

      // 清除相关缓存
      await this.clearUserCache(userId);

      logger.info('用户信息更新成功', { userId, updateData: Object.keys(allowedUpdateData) });

      return updatedUser;
    } catch (error) {
      logger.error('更新用户信息失败', { userId, error: error.message });
      throw new Error('更新用户信息失败');
    }
  }

  /**
   * 获取用户学习统计
   * @param {number} userId 用户ID
   * @returns {Promise<object>} 学习统计数据
   */
  async getUserStats(userId) {
    try {
      const cacheKey = `user:stats:${userId}`;
      let stats = await redisOps.get(cacheKey);

      if (stats) {
        return stats;
      }

      // 从数据库获取统计数据
      const userStats = await User.getStats(userId);

      // 缓存统计数据（10分钟）
      await redisOps.setex(cacheKey, 600, userStats);

      return userStats;
    } catch (error) {
      logger.error('获取用户统计失败', { userId, error: error.message });
      throw new Error('获取用户统计失败');
    }
  }

  /**
   * 更新用户积分
   * @param {number} userId 用户ID
   * @param {number} points 积分变化量（可为负数）
   * @param {string} reason 积分变化原因
   * @returns {Promise<object>} 更新后的用户信息
   */
  async updateUserPoints(userId, points, reason) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('用户不存在');
      }

      const currentPoints = user.total_points || 0;
      const newPoints = Math.max(0, currentPoints + points);

      const updatedUser = await User.update(userId, {
        total_points: newPoints
      });

      // 记录积分变化日志
      logger.info('用户积分变化', {
        userId,
        oldPoints: currentPoints,
        newPoints,
        change: points,
        reason
      });

      // 清除相关缓存
      await this.clearUserCache(userId);

      return updatedUser;
    } catch (error) {
      logger.error('更新用户积分失败', { userId, points, error: error.message });
      throw new Error('更新用户积分失败');
    }
  }

  /**
   * 获取用户排行榜
   * @param {string} type 排行榜类型（points, poems, time）
   * @param {number} limit 返回数量限制
   * @returns {Promise<Array>} 排行榜数据
   */
  async getLeaderboard(type = 'points', limit = 10) {
    try {
      const cacheKey = `leaderboard:${type}:${limit}`;
      let leaderboard = await redisOps.get(cacheKey);

      if (leaderboard) {
        return leaderboard;
      }

      // 从数据库获取排行榜数据
      const leaderboardData = await User.getLeaderboard(type, limit);

      // 缓存排行榜数据（5分钟）
      await redisOps.setex(cacheKey, 300, leaderboardData);

      return leaderboardData;
    } catch (error) {
      logger.error('获取排行榜失败', { type, error: error.message });
      throw new Error('获取排行榜失败');
    }
  }

  /**
   * 绑定手机号
   * @param {number} userId 用户ID
   * @param {string} phone 手机号
   * @param {string} code 验证码
   * @returns {Promise<boolean>}
   */
  async bindPhone(userId, phone, code) {
    try {
      // TODO: 验证手机验证码
      // const verifyResult = await this.verifyPhoneCode(phone, code);
      // if (!verifyResult) {
      //   throw new Error('验证码错误或已过期');
      // }

      // 检查手机号是否已被绑定
      const existingUser = await User.findByPhone(phone);
      if (existingUser && existingUser.id !== userId) {
        throw new Error('该手机号已被其他用户绑定');
      }

      // 绑定手机号
      await User.update(userId, { phone });

      // 清除相关缓存
      await this.clearUserCache(userId);

      logger.info('用户绑定手机号成功', { userId, phone });

      return true;
    } catch (error) {
      logger.error('绑定手机号失败', { userId, phone, error: error.message });
      throw new Error(error.message || '绑定手机号失败');
    }
  }

  /**
   * 清除用户相关缓存
   * @param {number} userId 用户ID
   * @returns {Promise<boolean>}
   */
  async clearUserCache(userId) {
    try {
      const patterns = [
        `user:profile:${userId}`,
        `user:stats:${userId}`,
        `user:session:${userId}`
      ];

      for (const pattern of patterns) {
        await redisOps.del(pattern);
      }

      return true;
    } catch (error) {
      logger.error('清除用户缓存失败', { userId, error: error.message });
      return false;
    }
  }

  /**
   * 清理用户敏感信息
   * @param {object} user 用户信息
   * @returns {object} 清理后的用户信息
   */
  sanitizeUserData(user) {
    if (!user) return null;

    const {
      id,
      wx_openid,
      nickname,
      avatar_url,
      phone,
      role,
      total_points,
      created_at,
      updated_at
    } = user;

    return {
      id,
      wx_openid,
      nickname,
      avatar_url,
      phone: phone ? this.maskPhone(phone) : null, // 手机号脱敏
      role,
      total_points: total_points || 0,
      created_at,
      updated_at
    };
  }

  /**
   * 手机号脱敏
   * @param {string} phone 手机号
   * @returns {string} 脱敏后的手机号
   */
  maskPhone(phone) {
    if (!phone) return '';
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  }
}

module.exports = new UserService();