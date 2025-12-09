const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { auth } = require('../middleware/auth');

// 微信登录
router.post('/login', AuthController.wxLogin);

// 绑定手机号（需要登录）
router.post('/bind-phone', auth, AuthController.bindPhone);

// 获取用户信息（需要登录）
router.get('/user', auth, AuthController.getUserInfo);

// 更新用户信息（需要登录）
router.put('/user', auth, AuthController.updateUserInfo);

module.exports = router;