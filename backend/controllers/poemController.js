const Poem = require('../models/Poem');
const logger = require('../utils/logger');

class PoemController {
  // 获取诗词列表
  static async getList(req, res) {
    try {
      const {
        page = 1,
        limit = 20,
        dynasty_id,
        category_id,
        difficulty_level,
        grade_range,
        keyword
      } = req.query;

      // 参数验证
      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.min(100, Math.max(1, parseInt(limit))); // 限制最大每页100条

      const options = {
        page: pageNum,
        limit: limitNum,
        dynasty_id,
        category_id,
        difficulty_level,
        grade_range,
        keyword
      };

      const result = await Poem.getList(options);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('获取诗词列表失败:', error);
      res.status(500).json({
        success: false,
        message: '获取诗词列表失败',
        error: error.message
      });
    }
  }

  // 获取诗词详情
  static async getDetail(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      if (!id || isNaN(id)) {
        return res.status(400).json({
          success: false,
          message: '诗词ID无效'
        });
      }

      const poem = await Poem.getById(parseInt(id));

      if (!poem) {
        return res.status(404).json({
          success: false,
          message: '诗词不存在'
        });
      }

      // 增加浏览次数
      await Poem.incrementViews(parseInt(id));

      // 如果用户已登录，检查是否收藏
      let isFavorited = false;
      if (userId) {
        // 这里可以添加收藏状态检查逻辑
      }

      res.json({
        success: true,
        data: {
          ...poem,
          is_favorited: isFavorited
        }
      });
    } catch (error) {
      logger.error('获取诗词详情失败:', error);
      res.status(500).json({
        success: false,
        message: '获取诗词详情失败',
        error: error.message
      });
    }
  }

  // 每日推荐
  static async getDailyRecommend(req, res) {
    try {
      const poem = await Poem.getDailyRecommend();

      if (!poem) {
        return res.status(404).json({
          success: false,
          message: '暂无推荐诗词'
        });
      }

      res.json({
        success: true,
        data: poem
      });
    } catch (error) {
      logger.error('获取每日推荐失败:', error);
      res.status(500).json({
        success: false,
        message: '获取每日推荐失败',
        error: error.message
      });
    }
  }

  // 搜索诗词
  static async search(req, res) {
    try {
      const { keyword, page = 1, limit = 20, searchType = 'all' } = req.query;

      if (!keyword || keyword.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: '搜索关键词不能为空'
        });
      }

      // 参数验证
      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.min(100, Math.max(1, parseInt(limit))); // 限制最大每页100条

      // 验证搜索类型
      const validSearchTypes = ['all', 'title', 'author', 'tags'];
      const finalSearchType = validSearchTypes.includes(searchType) ? searchType : 'all';

      const options = {
        page: pageNum,
        limit: limitNum,
        searchType: finalSearchType
      };

      console.log(`🔍 搜索请求: 关键词="${keyword}", 搜索类型=${finalSearchType}, 页码=${pageNum}, 每页=${limitNum}`);

      const result = await Poem.search(keyword.trim(), options);

      res.json({
        success: true,
        data: {
          ...result,
          searchType: finalSearchType,
          searchTips: {
            all: '在标题、作者、内容和标签中搜索',
            title: '仅在诗词标题中搜索',
            author: '仅在作者姓名中搜索',
            tags: '仅在标签中搜索（支持精确匹配，如"思乡,月亮"）'
          }
        }
      });
    } catch (error) {
      console.error('❌ 搜索控制器错误:', error);
      logger.error('搜索诗词失败:', error);
      res.status(500).json({
        success: false,
        message: '搜索失败',
        error: error.message
      });
    }
  }

  // 获取热门诗词
  static async getPopular(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;

      // 参数验证
      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.min(100, Math.max(1, parseInt(limit))); // 限制最大每页100条

      const options = {
        page: pageNum,
        limit: limitNum
      };

      const result = await Poem.getPopular(options);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('获取热门诗词失败:', error);
      res.status(500).json({
        success: false,
        message: '获取热门诗词失败',
        error: error.message
      });
    }
  }

  // 收藏/取消收藏诗词
  static async toggleFavorite(req, res) {
    try {
      const userId = req.user.userId;
      const { poemId } = req.body;

      if (!poemId || isNaN(poemId)) {
        return res.status(400).json({
          success: false,
          message: '诗词ID无效'
        });
      }

      const result = await Poem.toggleFavorite(userId, parseInt(poemId));

      res.json({
        success: true,
        message: result.favorited ? '收藏成功' : '取消收藏成功',
        data: result
      });
    } catch (error) {
      logger.error('收藏操作失败:', error);
      res.status(500).json({
        success: false,
        message: '收藏操作失败',
        error: error.message
      });
    }
  }

  // 获取用户收藏列表
  static async getFavorites(req, res) {
    try {
      const userId = req.user.userId;
      const { page = 1, limit = 20 } = req.query;

      // 参数验证
      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.min(100, Math.max(1, parseInt(limit))); // 限制最大每页100条

      const result = await Poem.getUserFavorites(userId, pageNum, limitNum);

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('获取收藏列表失败:', error);
      res.status(500).json({
        success: false,
        message: '获取收藏列表失败',
        error: error.message
      });
    }
  }

  // 获取每日推荐诗词列表
  static async getDailyRecommendations(req, res) {
    try {
      const { limit = 5 } = req.query;
      const limitNum = Math.min(20, Math.max(1, parseInt(limit))); // 限制最大20条

      // 暂时跳过数据库查询，直接返回默认推荐诗词
      const defaultPoems = [
        { id: 1, title: '静夜思', author_name: '李白', dynasty_name: '唐' },
        { id: 2, title: '春晓', author_name: '孟浩然', dynasty_name: '唐' },
        { id: 3, title: '登鹳雀楼', author_name: '王之涣', dynasty_name: '唐' },
        { id: 4, title: '望庐山瀑布', author_name: '李白', dynasty_name: '唐' },
        { id: 5, title: '枫桥夜泊', author_name: '张继', dynasty_name: '唐' },
        { id: 6, title: '春江花月夜', author_name: '张若虚', dynasty_name: '唐' },
        { id: 7, title: '将进酒', author_name: '李白', dynasty_name: '唐' },
        { id: 8, title: '水调歌头', author_name: '苏轼', dynasty_name: '宋' }
      ];

      res.json({
        success: true,
        data: defaultPoems.slice(0, limitNum)
      });
    } catch (error) {
      console.error('获取每日推荐诗词失败:', error);
      logger.error('获取每日推荐诗词失败:', error);

      res.status(500).json({
        success: false,
        message: '获取每日推荐诗词失败',
        error: error.message
      });
    }
  }

  // 获取诗词分类
  static async getCategories(req, res) {
    try {
      // 这里返回固定的分类信息
      const categories = [
        { id: 'elementary', name: '小学必背', description: '小学阶段必背古诗词' },
        { id: 'tang', name: '唐诗', description: '唐代经典诗词' },
        { id: 'song', name: '宋词', description: '宋代经典词作' },
        { id: 'yuan', name: '元曲', description: '元代经典曲作' }
      ];

      res.json({
        success: true,
        data: categories
      });
    } catch (error) {
      logger.error('获取分类失败:', error);
      res.status(500).json({
        success: false,
        message: '获取分类失败',
        error: error.message
      });
    }
  }
}

module.exports = PoemController;