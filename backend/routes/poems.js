const express = require('express');
const router = express.Router();
const PoemController = require('../controllers/poemController');
const { auth, optionalAuth } = require('../middleware/auth');

// 获取诗词列表
router.get('/', PoemController.getList);

// 每日推荐
router.get('/daily/recommend', PoemController.getDailyRecommend);

// 每日推荐诗词列表
router.get('/daily-recommendations', PoemController.getDailyRecommendations);

// 搜索诗词
router.get('/search', PoemController.search);

// 获取热门诗词
router.get('/popular/list', PoemController.getPopular);

// 获取诗词分类
router.get('/categories/list', PoemController.getCategories);

// 获取诗词详情（放在最后，避免与其他路由冲突）
router.get('/:id', optionalAuth, PoemController.getDetail);

// 收藏/取消收藏诗词（需要登录）
router.post('/favorite', auth, PoemController.toggleFavorite);

// 获取用户收藏列表（需要登录）
router.get('/favorites/list', auth, PoemController.getFavorites);

module.exports = router;