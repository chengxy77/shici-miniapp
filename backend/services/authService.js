/**
 * 认证服务层
 * 符合微信小程序开发规范
 */
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { redisOps } = require('../config/database');
const jwtConfig = require('../config/jwt');
const logger = require('../utils/logger');

class AuthService {
  /**
   * 微信登录处理
   * @param {string} code 微信登录code
   * @param {object} userInfo 用户信息
   * @returns {Promise<object>} 登录结果
   */
  async wxLogin(code, userInfo) {
    try {
      // TODO: 调用微信接口获取openid和session_key
      // 这里需要集成微信API
      const openid = 'mock_openid_' + Date.now(); // 模拟openid
      const sessionKey = 'mock_session_key'; // 模拟session_key

      // 查找或创建用户
      let user = await User.findByOpenid(openid);

      if (!user) {
        // 创建新用户
        user = await User.create({
          wx_openid: openid,
          wx_unionid: null, // 可选
          nickname: userInfo.nickName || '微信用户',
          avatar_url: userInfo.avatarUrl || '',
          role: 'student'
        });
        logger.info('创建新用户', { openid, nickname: user.nickname });
      } else {
        // 更新用户信息
        await User.update(user.id, {
          nickname: userInfo.nickName || user.nickname,
          avatar_url: userInfo.avatarUrl || user.avatar_url,
          last_login_time: new Date()
        });
        logger.info('用户登录', { openid, nickname: user.nickname });
      }

      // 生成JWT令牌
      const tokens = this.generateTokens(user);

      // 缓存用户信息
      await this.cacheUserInfo(user.id, {
        ...user,
        sessionKey
      });

      return {
        user: this.sanitizeUserData(user),
        tokens
      };
    } catch (error) {
      logger.error('微信登录失败', { code, error: error.message });
      throw new Error('登录失败，请稍后重试');
    }
  }

  /**
   * 生成访问令牌和刷新令牌
   * @param {object} user 用户信息
   * @returns {object} 令牌对象
   */
  generateTokens(user) {
    const payload = {
      id: user.id,
      openid: user.wx_openid,
      nickname: user.nickname,
      role: user.role,
      type: 'access'
    };

    const accessToken = jwt.sign(payload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn,
      issuer: jwtConfig.issuer,
      audience: jwtConfig.audience,
      algorithm: jwtConfig.algorithm
    });

    const refreshPayload = {
      ...payload,
      type: 'refresh'
    };

    const refreshToken = jwt.sign(refreshPayload, jwtConfig.refreshToken.secret, {
      expiresIn: jwtConfig.refreshToken.expiresIn,
      issuer: jwtConfig.issuer,
      audience: jwtConfig.audience,
      algorithm: jwtConfig.algorithm
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: jwtConfig.expiresIn
    };
  }

  /**
   * 验证访问令牌
   * @param {string} token 访问令牌
   * @returns {Promise<object>} 解码后的用户信息
   */
  async verifyAccessToken(token) {
    try {
      // 检查Token是否在黑名单中
      const isBlacklisted = await redisOps.exists(`${jwtConfig.blacklist.prefix}${token}`);
      if (isBlacklisted) {
        throw new Error('Token已失效');
      }

      // 验证Token
      const decoded = jwt.verify(token, jwtConfig.secret, {
        issuer: jwtConfig.issuer,
        audience: jwtConfig.audience,
        algorithms: [jwtConfig.algorithm]
      });

      if (decoded.type !== 'access') {
        throw new Error('无效的令牌类型');
      }

      return decoded;
    } catch (error) {
      logger.error('Token验证失败', { token: token.substring(0, 20) + '...', error: error.message });
      throw new Error('Token验证失败');
    }
  }

  /**
   * 刷新访问令牌
   * @param {string} refreshToken 刷新令牌
   * @returns {Promise<object>} 新的令牌对象
   */
  async refreshAccessToken(refreshToken) {
    try {
      // 验证刷新令牌
      const decoded = jwt.verify(refreshToken, jwtConfig.refreshToken.secret, {
        issuer: jwtConfig.issuer,
        audience: jwtConfig.audience,
        algorithms: [jwtConfig.algorithm]
      });

      if (decoded.type !== 'refresh') {
        throw new Error('无效的刷新令牌');
      }

      // 获取用户最新信息
      const user = await User.findById(decoded.id);
      if (!user) {
        throw new Error('用户不存在');
      }

      // 生成新的令牌
      const tokens = this.generateTokens(user);

      // 将旧的刷新令牌加入黑名单
      await this.blacklistToken(refreshToken);

      logger.info('刷新访问令牌', { userId: user.id });

      return {
        user: this.sanitizeUserData(user),
        tokens
      };
    } catch (error) {
      logger.error('刷新令牌失败', { error: error.message });
      throw new Error('刷新令牌失败');
    }
  }

  /**
   * 用户注销
   * @param {string} accessToken 访问令牌
   * @param {string} refreshToken 刷新令牌
   * @returns {Promise<boolean>}
   */
  async logout(accessToken, refreshToken) {
    try {
      // 将令牌加入黑名单
      if (accessToken) {
        await this.blacklistToken(accessToken);
      }
      if (refreshToken) {
        await this.blacklistToken(refreshToken);
      }

      // TODO: 清除用户缓存信息
      // await redisOps.del(`user:session:${userId}`);

      logger.info('用户注销成功');
      return true;
    } catch (error) {
      logger.error('注销失败', { error: error.message });
      throw new Error('注销失败');
    }
  }

  /**
   * 将令牌加入黑名单
   * @param {string} token 令牌
   * @returns {Promise<boolean>}
   */
  async blacklistToken(token) {
    try {
      // 解码token获取过期时间
      const decoded = jwt.decode(token);
      if (!decoded || !decoded.exp) {
        return false;
      }

      // 计算剩余过期时间
      const now = Math.floor(Date.now() / 1000);
      const ttl = decoded.exp - now;

      if (ttl > 0) {
        await redisOps.setex(
          `${jwtConfig.blacklist.prefix}${token}`,
          ttl,
          'blacklisted'
        );
      }

      return true;
    } catch (error) {
      logger.error('加入黑名单失败', { error: error.message });
      return false;
    }
  }

  /**
   * 缓存用户信息
   * @param {number} userId 用户ID
   * @param {object} userInfo 用户信息
   * @returns {Promise<boolean>}
   */
  async cacheUserInfo(userId, userInfo) {
    try {
      const cacheKey = `user:session:${userId}`;
      await redisOps.setex(cacheKey, 3600, userInfo); // 缓存1小时
      return true;
    } catch (error) {
      logger.error('缓存用户信息失败', { userId, error: error.message });
      return false;
    }
  }

  /**
   * 清理用户敏感信息
   * @param {object} user 用户信息
   * @returns {object} 清理后的用户信息
   */
  sanitizeUserData(user) {
    const { id, wx_openid, nickname, avatar_url, role, total_points, created_at, updated_at } = user;
    return {
      id,
      wx_openid,
      nickname,
      avatar_url,
      role,
      total_points: total_points || 0,
      created_at,
      updated_at
    };
  }
}

module.exports = new AuthService();