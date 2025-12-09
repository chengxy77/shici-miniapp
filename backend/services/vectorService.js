const qdrantService = require('../config/qdrant');
const aiService = require('./aiService');
const logger = require('../utils/logger');
const cacheService = require('./cacheService');

class VectorService {
  constructor() {
    this.collectionName = 'poems_collection';
    this.defaultLimit = 3;
    this.scoreThreshold = 0.6;
    this.vectorSize = 2048; // doubao-embedding-large-text-250515的向量维度
  }

  /**
   * 文本向量化
   * @param {string} text 待向量化的文本
   * @returns {Array<number>} 2048维向量
   */
  async generateTextVector(text) {
    try {
      if (!text || typeof text !== 'string' || text.trim().length === 0) {
        throw new Error('文本内容不能为空');
      }

      // 预处理文本
      const processedText = this.preprocessText(text);

      // 检查缓存
      const cacheKey = `text_vector:${this.md5(processedText)}`;
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        logger.info('使用文本向量化缓存结果');
        return cached;
      }

      logger.info(`开始文本向量化，文本长度: ${processedText.length}`);

      // 调用AI服务生成向量
      const vector = await aiService.generateTextVector(processedText);

      // 验证向量
      if (!Array.isArray(vector) || vector.length !== this.vectorSize) {
        throw new Error(`向量维度错误: ${vector?.length || 0}, 期望: ${this.vectorSize}`);
      }

      // 缓存结果（7天）
      await cacheService.set(cacheKey, vector, 604800);

      logger.info(`文本向量化完成，维度: ${vector.length}`);
      return vector;

    } catch (error) {
      logger.error('文本向量化失败:', error);

      // 如果是API限流，抛出原始错误
      if (error.message.includes('过于频繁') || error.message.includes('限流')) {
        throw error;
      }

      // 其他错误提供降级方案
      return this.generateFallbackVector(text);
    }
  }

  /**
   * 向量相似性搜索诗词
   * @param {string|Array} query 查询文本或向量
   * @param {Object} options 搜索选项
   * @returns {Array} 匹配的诗词列表
   */
  async searchSimilarPoems(query, options = {}) {
    try {
      const {
        limit = this.defaultLimit,
        filters = {},
        score_threshold = this.scoreThreshold,
        with_payload = true
      } = options;

      let queryVector;

      // 如果查询是文本，先向量化
      if (typeof query === 'string') {
        queryVector = await this.generateTextVector(query);
      } else if (Array.isArray(query)) {
        queryVector = query;
      } else {
        throw new Error('查询参数必须是文本或向量');
      }

      // 生成缓存键
      const cacheKey = `vector_search:${this.md5(JSON.stringify({
        vector: queryVector.slice(0, 100), // 取前100维作为key的一部分
        filters,
        limit,
        score_threshold
      }))}`;

      // 检查缓存
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        logger.info('使用向量搜索缓存结果');
        return cached;
      }

      logger.info(`开始向量搜索，限制: ${limit}, 阈值: ${score_threshold}`);

      // 构建Qdrant过滤器
      const qdrantFilter = this.buildQdrantFilter(filters);

      // 执行向量搜索
      const searchResult = await qdrantService.searchVectors(queryVector, {
        collection: this.collectionName,
        limit,
        score_threshold,
        filter: qdrantFilter,
        with_payload: with_payload,
        with_vector: false // 不需要返回向量以减少数据传输
      });

      if (!searchResult.success) {
        throw new Error(searchResult.error || '向量搜索失败');
      }

      // 解析搜索结果
      const poems = this.parseSearchResults(searchResult.data);

      // 缓存结果（30分钟）
      await cacheService.set(cacheKey, poems, 1800);

      logger.info(`向量搜索完成，返回 ${poems.length} 首诗词`);
      return poems;

    } catch (error) {
      logger.error('向量搜索失败:', error);

      // 如果是服务不可用，返回默认诗词
      if (error.message.includes('不可用') || error.message.includes('连接')) {
        return this.getDefaultPoems();
      }

      throw error;
    }
  }

  /**
   * 批量搜索诗词
   * @param {Array<string|Array>} queries 查询列表
   * @param {Object} options 搜索选项
   * @returns {Array} 搜索结果列表
   */
  async batchSearchPoems(queries, options = {}) {
    try {
      if (!Array.isArray(queries) || queries.length === 0) {
        throw new Error('查询列表不能为空');
      }

      if (queries.length > 10) {
        throw new Error('批量查询最多支持10个查询');
      }

      const { limit = this.defaultLimit, filters = {} } = options;
      const results = [];

      logger.info(`开始批量搜索，查询数量: ${queries.length}`);

      // 并发处理查询
      const searchPromises = queries.map(async (query, index) => {
        try {
          const poems = await this.searchSimilarPoems(query, {
            limit,
            filters,
            score_threshold: options.score_threshold
          });

          return {
            index,
            query: typeof query === 'string' ? query.substring(0, 50) : 'vector',
            success: true,
            data: poems
          };
        } catch (error) {
          logger.error(`批量搜索第${index}项失败:`, error);
          return {
            index,
            query: typeof query === 'string' ? query.substring(0, 50) : 'vector',
            success: false,
            error: error.message,
            data: []
          };
        }
      });

      const batchResults = await Promise.all(searchPromises);

      // 重新组织结果
      for (const result of batchResults) {
        results[result.index] = result;
      }

      const successCount = results.filter(r => r.success).length;
      logger.info(`批量搜索完成，成功: ${successCount}/${results.length}`);

      return {
        results,
        total: results.length,
        success_count: successCount,
        failure_count: results.length - successCount
      };

    } catch (error) {
      logger.error('批量搜索失败:', error);
      throw error;
    }
  }

  /**
   * 根据诗词ID获取详细信息
   * @param {Array<number>} poemIds 诗词ID列表
   * @returns {Array} 诗词详细信息
   */
  async getPoemsByIds(poemIds) {
    try {
      if (!Array.isArray(poemIds) || poemIds.length === 0) {
        throw new Error('诗词ID列表不能为空');
      }

      // 检查缓存
      const cacheKey = `poems_by_ids:${this.md5(poemIds.join(','))}`;
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        logger.info('使用诗词查询缓存结果');
        return cached;
      }

      logger.info(`查询诗词详情，ID数量: ${poemIds.length}`);

      // 使用Qdrant根据ID查询
      const searchResult = await qdrantService.searchByIds(poemIds, {
        collection: this.collectionName,
        with_payload: true
      });

      if (!searchResult.success) {
        throw new Error(searchResult.error || '诗词查询失败');
      }

      const poems = this.parseSearchResults(searchResult.data);

      // 缓存结果（1小时）
      await cacheService.set(cacheKey, poems, 3600);

      logger.info(`诗词详情查询完成，返回 ${poems.length} 首诗词`);
      return poems;

    } catch (error) {
      logger.error('诗词详情查询失败:', error);
      throw error;
    }
  }

  /**
   * 构建Qdrant过滤器
   * @param {Object} filters 过滤条件
   * @returns {Object} Qdrant过滤器
   */
  buildQdrantFilter(filters) {
    if (!filters || Object.keys(filters).length === 0) {
      return undefined;
    }

    const mustConditions = [];

    // 朝代过滤
    if (filters.dynasty_id || filters.dynasty) {
      mustConditions.push({
        key: 'dynasty_id',
        match: { value: filters.dynasty_id || filters.dynasty }
      });
    }

    // 难度等级过滤
    if (filters.difficulty_level) {
      mustConditions.push({
        key: 'difficulty_level',
        match: { value: filters.difficulty_level }
      });
    }

    // 作者过滤
    if (filters.author_name) {
      mustConditions.push({
        key: 'author_name',
        match: { value: filters.author_name }
      });
    }

    // 分类过滤
    if (filters.category_id) {
      mustConditions.push({
        key: 'category_id',
        match: { value: filters.category_id }
      });
    }

    // 年级范围过滤
    if (filters.grade_range) {
      mustConditions.push({
        key: 'grade_range',
        match: { value: filters.grade_range }
      });
    }

    // 标签过滤（可以模糊匹配）
    if (filters.tags && Array.isArray(filters.tags)) {
      for (const tag of filters.tags) {
        mustConditions.push({
          key: 'tags',
          match: { value: tag }
        });
      }
    }

    return mustConditions.length > 0 ? { must: mustConditions } : undefined;
  }

  /**
   * 解析搜索结果
   * @param {Array} searchResults Qdrant搜索结果
   * @returns {Array} 解析后的诗词列表
   */
  parseSearchResults(searchResults) {
    if (!Array.isArray(searchResults)) {
      return [];
    }

    return searchResults.map(result => {
      const payload = result.payload || {};

      return {
        poem_id: payload.poem_id,
        title: payload.title || '未知标题',
        author: payload.author_name || '佚名',
        content: payload.content || '',
        dynasty: payload.dynasty || '未知',
        dynasty_id: payload.dynasty_id,
        difficulty_level: payload.difficulty_level || 1,
        grade_range: payload.grade_range || '',
        category_id: payload.category_id,
        tags: payload.tags || [],
        similarity: result.score || 0,
        vector_id: result.id
      };
    });
  }

  /**
   * 文本预处理
   * @param {string} text 原始文本
   * @returns {string} 处理后的文本
   */
  preprocessText(text) {
    if (!text || typeof text !== 'string') {
      return '';
    }

    return text
      .trim()
      // 移除多余的空白字符
      .replace(/\s+/g, ' ')
      // 限制最大长度
      .substring(0, 2000);
  }

  /**
   * 生成降级向量（当向量化服务不可用时使用）
   * @param {string} text 文本内容
   * @returns {Array<number>} 降级向量
   */
  generateFallbackVector(text) {
    logger.warn('使用降级向量化方案');

    const vector = [];
    const processedText = this.preprocessText(text);

    // 基于文本内容的简单哈希向量生成
    let seed = 0;
    for (let i = 0; i < processedText.length; i++) {
      seed = ((seed << 5) - seed) + processedText.charCodeAt(i);
      seed = seed & seed; // 转换为32位整数
    }

    // 使用伪随机数生成向量
    for (let i = 0; i < this.vectorSize; i++) {
      const random = Math.sin(seed + i * 0.1) * 0.5 + 0.5;
      vector.push(random);
    }

    // 归一化向量
    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    return vector.map(val => val / magnitude);
  }

  /**
   * 获取默认诗词（降级方案）
   * @returns {Array} 默认诗词列表
   */
  getDefaultPoems() {
    return [
      {
        poem_id: 1,
        title: '静夜思',
        author: '李白',
        content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。',
        dynasty: '唐',
        dynasty_id: 1,
        difficulty_level: 1,
        grade_range: '小学低年级',
        category_id: 1,
        tags: ['思乡', '月亮', '夜晚'],
        similarity: 0.8,
        vector_id: 'fallback_1'
      },
      {
        poem_id: 2,
        title: '春晓',
        author: '孟浩然',
        content: '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。',
        dynasty: '唐',
        dynasty_id: 1,
        difficulty_level: 1,
        grade_range: '小学低年级',
        category_id: 1,
        tags: ['春天', '自然', '田园'],
        similarity: 0.7,
        vector_id: 'fallback_2'
      },
      {
        poem_id: 3,
        title: '登鹳雀楼',
        author: '王之涣',
        content: '白日依山尽，黄河入海流。欲穷千里目，更上一层楼。',
        dynasty: '唐',
        dynasty_id: 1,
        difficulty_level: 2,
        grade_range: '小学中年级',
        category_id: 1,
        tags: ['登高', '远景', '哲理'],
        similarity: 0.6,
        vector_id: 'fallback_3'
      }
    ];
  }

  /**
   * 生成MD5哈希
   * @param {string} text 待哈希的文本
   * @returns {string} MD5哈希值
   */
  md5(text) {
    const crypto = require('crypto');
    return crypto.createHash('md5').update(text).digest('hex');
  }

  /**
   * 测试向量服务连接
   * @returns {Object} 测试结果
   */
  async testConnection() {
    try {
      // 测试Qdrant连接
      const qdrantResult = await qdrantService.testConnection();

      // 测试向量化服务
      const vectorTest = await this.generateTextVector('测试文本');

      return {
        success: true,
        qdrant: qdrantResult.success ? 'ok' : 'error',
        vector_service: Array.isArray(vectorTest) && vectorTest.length === this.vectorSize ? 'ok' : 'error',
        message: '向量服务连接正常'
      };
    } catch (error) {
      logger.error('向量服务连接测试失败:', error);
      return {
        success: false,
        qdrant: 'error',
        vector_service: 'error',
        error: error.message
      };
    }
  }

  /**
   * 获取集合统计信息
   * @returns {Object} 统计信息
   */
  async getCollectionStats() {
    try {
      const collectionInfo = await qdrantService.getCollectionInfo(this.collectionName);

      if (!collectionInfo.success) {
        throw new Error(collectionInfo.error);
      }

      const result = collectionInfo.data;
      return {
        success: true,
        total_points: result.points_count || 0,
        indexed_points: result.indexed_vectors_count || 0,
        segments_count: result.segments_count || 0,
        vector_size: result.config?.vectors?.size || 0,
        distance: result.config?.vectors?.distance || 'unknown',
        status: result.status || 'unknown'
      };
    } catch (error) {
      logger.error('获取集合统计信息失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new VectorService();