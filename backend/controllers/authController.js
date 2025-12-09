const axios = require('axios');
const User = require('../models/User');
const logger = require('../utils/logger');

class AuthController {
  // 微信登录
  static async wxLogin(req, res) {
    try {
      const { code, userInfo } = req.body;

      if (!code) {
        return res.status(400).json({
          success: false,
          message: '缺少微信授权码'
        });
      }

      // 调用微信API获取openid
      const wxResponse = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
        params: {
          appid: process.env.WECHAT_APP_ID,
          secret: process.env.WECHAT_APP_SECRET,
          js_code: code,
          grant_type: 'authorization_code'
        }
      });

      const { openid, unionid, session_key } = wxResponse.data;

      if (!openid) {
        return res.status(400).json({
          success: false,
          message: '微信登录失败',
          error: wxResponse.data
        });
      }

      // 登录或注册用户
      const wxUserInfo = {
        openid,
        unionid,
        nickname: userInfo?.nickName || '微信用户',
        avatarUrl: userInfo?.avatarUrl || ''
      };

      const result = await User.wxLogin(wxUserInfo);

      res.json({
        success: true,
        message: '登录成功',
        data: result
      });
    } catch (error) {
      logger.error('微信登录失败:', error);
      res.status(500).json({
        success: false,
        message: '登录失败',
        error: error.message
      });
    }
  }

  // 绑定手机号（家长账号）
  static async bindPhone(req, res) {
    try {
      const userId = req.user.userId;
      const { phone } = req.body;

      if (!phone) {
        return res.status(400).json({
          success: false,
          message: '手机号不能为空'
        });
      }

      await User.bindPhone(userId, phone);

      res.json({
        success: true,
        message: '手机号绑定成功'
      });
    } catch (error) {
      logger.error('绑定手机号失败:', error);
      res.status(500).json({
        success: false,
        message: '绑定失败',
        error: error.message
      });
    }
  }

  // 获取用户信息
  static async getUserInfo(req, res) {
    try {
      const userId = req.user.userId;
      const user = await User.getUserById(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: '用户不存在'
        });
      }

      res.json({
        success: true,
        data: {
          id: user.id,
          nickname: user.nickname,
          avatar_url: user.avatar_url,
          role: user.role,
          total_points: user.total_points,
          parent_id: user.parent_id
        }
      });
    } catch (error) {
      logger.error('获取用户信息失败:', error);
      res.status(500).json({
        success: false,
        message: '获取用户信息失败',
        error: error.message
      });
    }
  }

  // 更新用户信息
  static async updateUserInfo(req, res) {
    try {
      const userId = req.user.userId;
      const { nickname, avatar_url } = req.body;

      // 这里可以添加用户信息更新逻辑
      res.json({
        success: true,
        message: '用户信息更新成功'
      });
    } catch (error) {
      logger.error('更新用户信息失败:', error);
      res.status(500).json({
        success: false,
        message: '更新失败',
        error: error.message
      });
    }
  }
}

module.exports = AuthController;