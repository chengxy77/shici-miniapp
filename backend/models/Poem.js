const { query, redisOps } = require('../config/database');
const logger = require('../utils/logger');
const ConvertUtil = require('../utils/convert');

class Poem {
  // 获取诗词列表
  static async getList(options = {}) {
    const {
      page = 1,
      limit = 20,
      dynasty_id,
      category_id,
      difficulty_level,
      grade_range,
      keyword
    } = options;

    try {
      let whereConditions = [];
      let params = [];

      // 构建查询条件
      if (dynasty_id) {
        whereConditions.push('p.dynasty_id = ?');
        params.push(dynasty_id);
      }

      if (category_id) {
        whereConditions.push('p.category_id = ?');
        params.push(category_id);
      }

      if (difficulty_level) {
        whereConditions.push('p.difficulty_level = ?');
        params.push(difficulty_level);
      }

      if (grade_range) {
        whereConditions.push('p.grade_range LIKE ?');
        params.push(`%${grade_range}%`);
      }

      if (keyword) {
        // 生成包含简繁体的搜索关键词
        const searchKeywords = ConvertUtil.generateSearchKeywords(keyword);
        let keywordConditions = [];

        searchKeywords.forEach(searchKeyword => {
          keywordConditions.push('(p.title LIKE ? OR p.author_name LIKE ? OR p.content LIKE ?)');
          params.push(`%${searchKeyword}%`, `%${searchKeyword}%`, `%${searchKeyword}%`);
        });

        whereConditions.push(`(${keywordConditions.join(' OR ')})`);
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

      // 分页计算
      const offset = (page - 1) * limit;

      // 查询诗词列表
      const poems = await query(`
        SELECT
          p.id,
          p.title,
          p.author_name,
          p.content,
          p.translation,
          p.annotation,
          p.appreciation,
          p.audio_url,
          p.difficulty_level,
          p.grade_range,
          p.tags,
          p.views_count,
          p.likes_count,
          d.name as dynasty_name,
          c.name as category_name,
          (SELECT COUNT(*) FROM user_favorites uf WHERE uf.poem_id = p.id) as favorite_count
        FROM poems p
        LEFT JOIN dynasties d ON p.dynasty_id = d.id
        LEFT JOIN categories c ON p.category_id = c.id
        ${whereClause}
        ORDER BY p.id DESC
        LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}
      `, params);

      // 查询总数
      const countResult = await query(`
        SELECT COUNT(*) as total
        FROM poems p
        ${whereClause}
      `, params);

      const total = countResult[0].total;
      const totalPages = Math.ceil(total / limit);

      return {
        poems,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: total,
          total_pages: totalPages,
          has_next: parseInt(page) < totalPages,
          has_prev: parseInt(page) > 1,
          next_page: parseInt(page) < totalPages ? parseInt(page) + 1 : null,
          prev_page: parseInt(page) > 1 ? parseInt(page) - 1 : null
        }
      };
    } catch (error) {
      logger.error('获取诗词列表失败:', error);
      throw new Error('获取诗词列表失败');
    }
  }

  // 获取诗词详情
  static async getById(id) {
    try {
      // 先从Redis缓存获取
      const cacheKey = `poem:${id}`;
      const cachedPoem = await redisOps.get(cacheKey);
      if (cachedPoem) {
        return cachedPoem;
      }

      // 从数据库获取
      const poems = await query(`
        SELECT
          p.*,
          d.name as dynasty_name,
          c.name as category_name
        FROM poems p
        LEFT JOIN dynasties d ON p.dynasty_id = d.id
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = ?
      `, [id]);

      if (poems.length === 0) {
        return null;
      }

      const poem = poems[0];

      // 处理图片URLs
      if (poem.image_urls) {
        try {
          poem.image_urls = JSON.parse(poem.image_urls);
        } catch (e) {
          poem.image_urls = [];
        }
      } else {
        poem.image_urls = [];
      }

      // 缓存到Redis（2小时）
      await redisOps.set(cacheKey, poem, 7200);

      return poem;
    } catch (error) {
      logger.error('获取诗词详情失败:', error);
      throw new Error('获取诗词详情失败');
    }
  }

  // 每日推荐
  static async getDailyRecommend() {
    try {
      const cacheKey = 'daily_recommend';
      const cached = await redisOps.get(cacheKey);
      if (cached) {
        return cached;
      }

      // 随机选择一首诗词
      const poems = await query(`
        SELECT
          p.id,
          p.title,
          p.author_name,
          p.content,
          p.translation,
          p.audio_url,
          d.name as dynasty_name
        FROM poems p
        LEFT JOIN dynasties d ON p.dynasty_id = d.id
        ORDER BY RAND()
        LIMIT 1
      `);

      if (poems.length === 0) {
        return null;
      }

      // 缓存1天
      await redisOps.set(cacheKey, poems[0], 86400);

      return poems[0];
    } catch (error) {
      logger.error('获取每日推荐失败:', error);
      throw new Error('获取每日推荐失败');
    }
  }

  // 搜索诗词
  static async search(keyword, options = {}) {
    const { page = 1, limit = 20, searchType = 'all' } = options;

    try {
      const offset = (page - 1) * limit;
      console.log('🔍 搜索请求: 关键词="' + keyword + '", 搜索类型=' + searchType + ', 页码=' + page + ', 每页=' + limit);
      console.log('🔍 开始搜索诗词，关键词:', keyword, '搜索类型:', searchType, '分页:', { page, limit, offset });

      // 生成包含简繁体的搜索关键词
      const searchKeywords = ConvertUtil.generateSearchKeywords(keyword);
      console.log('🔍 生成的搜索关键词:', searchKeywords);

      let whereClause = '';
      let queryParams = [];
      let orderByClause = 'p.views_count DESC, p.id DESC';

      // 根据搜索类型构建不同的查询条件
      if (searchType === 'tags') {
        // 纯标签搜索
        whereClause = '(p.tags LIKE ? OR p.tags LIKE ?)';
        queryParams = [
          `%${keyword}%`,                    // 标签模糊匹配
          `%,${keyword},%`                   // 标签精确匹配（逗号包围）
        ];
        orderByClause = 'CASE WHEN p.tags LIKE ? THEN 1 ELSE 2 END, p.views_count DESC, p.id DESC';
        queryParams.push(`%,${keyword},%`);
      } else if (searchType === 'author') {
        // 纯作者搜索
        whereClause = 'p.author_name LIKE ?';
        queryParams = [`%${keyword}%`];
        orderByClause = 'CASE WHEN p.author_name = ? THEN 1 WHEN p.author_name LIKE ? THEN 2 ELSE 3 END, p.views_count DESC, p.id DESC';
        queryParams.unshift(keyword, `${keyword}%`);
      } else if (searchType === 'title') {
        // 纯标题搜索
        whereClause = 'p.title LIKE ?';
        queryParams = [`%${keyword}%`];
        orderByClause = 'CASE WHEN p.title = ? THEN 1 WHEN p.title LIKE ? THEN 2 ELSE 3 END, p.views_count DESC, p.id DESC';
        queryParams.unshift(keyword, `${keyword}%`);
      } else {
        // 全文搜索（默认）
        whereClause = '(p.title LIKE ? OR p.author_name LIKE ? OR p.content LIKE ? OR p.tags LIKE ? OR p.tags LIKE ?)';
        queryParams = [
          `%${keyword}%`,                    // 标题模糊匹配
          `%${keyword}%`,                    // 作者模糊匹配
          `%${keyword}%`,                    // 内容模糊匹配
          `%${keyword}%`,                    // 标签模糊匹配
          `%,${keyword},%`                   // 标签精确匹配（用逗号包围）
        ];
        // 全文搜索时，简化排序逻辑，避免复杂的CASE语句参数冲突
        orderByClause = 'p.views_count DESC, p.id DESC';
      }

      // 执行搜索查询
      const poems = await query(`
        SELECT
          p.id,
          p.title,
          p.author_name,
          LEFT(p.content, 100) as content,
          p.difficulty_level,
          p.tags,
          d.name as dynasty_name,
          p.views_count,
          p.likes_count,
          0 as favorite_count
        FROM poems p
        LEFT JOIN dynasties d ON p.dynasty_id = d.id
        WHERE ${whereClause}
        ORDER BY ${orderByClause}
        LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}
      `, queryParams);

      console.log('🔍 搜索到诗词数量:', poems.length);

      // 获取总数
      const countResult = await query(`
        SELECT COUNT(*) as total
        FROM poems p
        WHERE ${whereClause}
      `, queryParams);

      const total = countResult[0].total;
      const totalPages = Math.ceil(total / limit);

      const result = {
        poems,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: total,
          total_pages: totalPages,
          has_next: parseInt(page) < totalPages,
          has_prev: parseInt(page) > 1,
          next_page: parseInt(page) < totalPages ? parseInt(page) + 1 : null,
          prev_page: parseInt(page) > 1 ? parseInt(page) - 1 : null
        },
        searchInfo: {
          originalKeyword: keyword,
          searchType: searchType,
          searchKeywords: searchKeywords,
          matchedFields: this.getMatchedFields(poems, keyword, searchType)
        }
      };

      console.log('🔍 搜索结果:', result.pagination);
      return result;
    } catch (error) {
      console.error('❌ 搜索诗词失败:', error);
      logger.error('搜索诗词失败:', error);
      throw new Error('搜索诗词失败');
    }
  }

  // 辅助方法：获取匹配的字段信息
  static getMatchedFields(poems, keyword, searchType) {
    if (searchType === 'all') {
      const fields = {
        title: 0,
        author: 0,
        content: 0,
        tags: 0
      };

      poems.forEach(poem => {
        if (poem.title && poem.title.toLowerCase().includes(keyword.toLowerCase())) {
          fields.title++;
        }
        if (poem.author_name && poem.author_name.toLowerCase().includes(keyword.toLowerCase())) {
          fields.author++;
        }
        if (poem.tags && poem.tags.toLowerCase().includes(keyword.toLowerCase())) {
          fields.tags++;
        }
        // 内容匹配太普遍，不单独统计
      });

      return Object.entries(fields)
        .filter(([key, value]) => value > 0)
        .map(([key, value]) => ({ field: key, count: value }));
    }
    return [];
  }

  // 获取热门诗词
  static async getPopular(options = {}) {
    const { page = 1, limit = 10 } = options;

    try {
      const cacheKey = `popular_poems_${page}_${limit}`;
      const cached = await redisOps.get(cacheKey);
      if (cached) {
        return cached;
      }

      const offset = (page - 1) * limit;

      const poems = await query(`
        SELECT
          p.id,
          p.title,
          p.author_name,
          p.content,
          p.tags,
          p.views_count,
          p.likes_count,
          d.name as dynasty_name,
          (SELECT COUNT(*) FROM user_favorites uf WHERE uf.poem_id = p.id) as favorite_count
        FROM poems p
        LEFT JOIN dynasties d ON p.dynasty_id = d.id
        ORDER BY (p.views_count + p.likes_count + favorite_count) DESC
        LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}
      `, []);

      // 获取总数
      const countResult = await query('SELECT COUNT(*) as total FROM poems p', []);

      const total = countResult[0].total;
      const totalPages = Math.ceil(total / limit);

      const result = {
        poems,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: total,
          total_pages: totalPages,
          has_next: parseInt(page) < totalPages,
          has_prev: parseInt(page) > 1,
          next_page: parseInt(page) < totalPages ? parseInt(page) + 1 : null,
          prev_page: parseInt(page) > 1 ? parseInt(page) - 1 : null
        }
      };

      // 缓存1小时
      await redisOps.set(cacheKey, result, 3600);

      return result;
    } catch (error) {
      logger.error('获取热门诗词失败:', error);
      throw new Error('获取热门诗词失败');
    }
  }

  // 收藏诗词
  static async toggleFavorite(userId, poemId) {
    try {
      // 检查是否已收藏
      const exists = await query(
        'SELECT id FROM user_favorites WHERE user_id = ? AND poem_id = ?',
        [userId, poemId]
      );

      if (exists.length > 0) {
        // 取消收藏
        await query(
          'DELETE FROM user_favorites WHERE user_id = ? AND poem_id = ?',
          [userId, poemId]
        );
        return { favorited: false };
      } else {
        // 添加收藏
        await query(
          'INSERT INTO user_favorites (user_id, poem_id) VALUES (?, ?)',
          [userId, poemId]
        );
        return { favorited: true };
      }
    } catch (error) {
      logger.error('收藏操作失败:', error);
      throw new Error('收藏操作失败');
    }
  }

  // 获取用户收藏列表
  static async getUserFavorites(userId, page = 1, limit = 20) {
    try {
      const offset = (page - 1) * limit;

      const poems = await query(`
        SELECT
          p.id,
          p.title,
          p.author_name,
          p.content,
          p.difficulty_level,
          d.name as dynasty_name,
          uf.created_at as favorited_at
        FROM user_favorites uf
        JOIN poems p ON uf.poem_id = p.id
        LEFT JOIN dynasties d ON p.dynasty_id = d.id
        WHERE uf.user_id = ?
        ORDER BY uf.created_at DESC
        LIMIT ${parseInt(limit)} OFFSET ${parseInt(offset)}
      `, [userId]);

      const countResult = await query(
        'SELECT COUNT(*) as total FROM user_favorites WHERE user_id = ?',
        [userId]
      );

      const total = countResult[0].total;
      const totalPages = Math.ceil(total / limit);

      return {
        poems,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: total,
          total_pages: totalPages,
          has_next: parseInt(page) < totalPages,
          has_prev: parseInt(page) > 1,
          next_page: parseInt(page) < totalPages ? parseInt(page) + 1 : null,
          prev_page: parseInt(page) > 1 ? parseInt(page) - 1 : null
        }
      };
    } catch (error) {
      logger.error('获取收藏列表失败:', error);
      throw new Error('获取收藏列表失败');
    }
  }

  // 增加浏览次数
  static async incrementViews(poemId) {
    try {
      await query(
        'UPDATE poems SET views_count = views_count + 1 WHERE id = ?',
        [poemId]
      );
    } catch (error) {
      logger.error('增加浏览次数失败:', error);
    }
  }
}

module.exports = Poem;
