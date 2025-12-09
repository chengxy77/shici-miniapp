const { QdrantClient } = require('@qdrant/js-client-rest');
const logger = require('../utils/logger');

class QdrantService {
  constructor() {
    this.client = new QdrantClient({
      url: process.env.QDRANT_URL || 'http://localhost:6333',
      apiKey: process.env.QDRANT_API_KEY || null,
      timeout: 30000
    });

    this.collectionName = 'poems_collection';
    this.vectorSize = 2048; // 豆包 doubao-embedding-large-text-250515 的向量维度
  }

  // 测试连接
  async testConnection() {
    try {
      // 使用collections接口测试连接
      const collections = await this.client.getCollections();
      logger.info('Qdrant连接成功');
      return { success: true, data: collections };
    } catch (error) {
      logger.error('Qdrant连接失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 创建诗词集合
  async createCollection() {
    try {
      // 检查集合是否已存在
      const collections = await this.client.getCollections();
      const exists = collections.collections.some(
        collection => collection.name === this.collectionName
      );

      if (exists) {
        logger.info(`集合 ${this.collectionName} 已存在`);
        return { success: true, message: '集合已存在' };
      }

      // 创建新集合
      await this.client.createCollection(this.collectionName, {
        vectors: {
          size: this.vectorSize,
          distance: 'Cosine'
        }
      });

      logger.info(`集合 ${this.collectionName} 创建成功`);
      return { success: true, message: '集合创建成功' };
    } catch (error) {
      logger.error('创建集合失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 添加向量数据
  async upsertPoints(points) {
    try {
      // 验证输入数据
      if (!Array.isArray(points) && (!points || !points.points)) {
        throw new Error('输入数据必须是点数组或包含points字段的对象');
      }

      // 标准化数据格式
      const pointsToInsert = Array.isArray(points) ? points : points.points;

      // 验证每个点
      for (let i = 0; i < pointsToInsert.length; i++) {
        const point = pointsToInsert[i];

        if (!point.id) {
          throw new Error(`第${i+1}个点缺少id字段`);
        }

        if (!point.vector || !Array.isArray(point.vector)) {
          throw new Error(`第${i+1}个点缺少有效的vector字段`);
        }

        if (point.vector.length !== this.vectorSize) {
          throw new Error(`第${i+1}个点的向量维度不正确: 期望${this.vectorSize}, 实际${point.vector.length}`);
        }
      }

      const result = await this.client.upsert(this.collectionName, {
        wait: true,
        points: pointsToInsert
      });

      logger.info(`成功插入 ${pointsToInsert.length} 个向量点到集合 ${this.collectionName}`);
      return { success: true, data: result };
    } catch (error) {
      logger.error('插入向量失败:', {
        message: error.message,
        collectionName: this.collectionName,
        pointsCount: Array.isArray(points) ? points.length : (points?.points?.length || 0)
      });
      return { success: false, error: error.message };
    }
  }

  // 向量搜索
  async searchVectors(queryVector, options = {}) {
    try {
      const {
        limit = 10,
        score_threshold = 0.6,
        filter = null,
        with_payload = true,
        with_vector = false
      } = options;

      const searchParams = {
        vector: queryVector,
        limit: limit,
        with_payload: with_payload,
        with_vector: with_vector
      };

      // 添加分数阈值
      if (score_threshold > 0) {
        searchParams.score_threshold = score_threshold;
      }

      // 添加过滤条件
      if (filter) {
        searchParams.filter = filter;
      }

      const result = await this.client.search(this.collectionName, searchParams);

      logger.info(`向量搜索返回 ${result.length} 个结果`);
      return { success: true, data: result };
    } catch (error) {
      logger.error('向量搜索失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 按ID检索
  async getPointsByIds(ids, with_payload = true) {
    try {
      const result = await this.client.retrieve(this.collectionName, {
        ids: ids,
        with_payload: with_payload
      });

      return { success: true, data: result };
    } catch (error) {
      logger.error('按ID检索失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 删除向量点
  async deletePoints(points_selector) {
    try {
      const result = await this.client.delete(this.collectionName, {
        points: points_selector
      });

      logger.info('向量删除成功');
      return { success: true, data: result };
    } catch (error) {
      logger.error('删除向量失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 获取集合信息
  async getCollectionInfo() {
    try {
      const info = await this.client.getCollection(this.collectionName);
      return { success: true, data: info.result };
    } catch (error) {
      logger.error('获取集合信息失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 统计集合数量
  async getCollectionCount() {
    try {
      const info = await this.getCollectionInfo();
      return { success: true, count: info.data.result.points_count };
    } catch (error) {
      logger.error('获取集合数量失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 清空集合
  async clearCollection() {
    try {
      await this.client.delete(this.collectionName, {
        points: {
          filter: {
            must: [
              {
                key: "embedding_type",
                match: { value: "test" }
              }
            ]
          }
        }
      });
      logger.info(`集合 ${this.collectionName} 测试数据已清空`);
      return { success: true, message: '测试数据清空成功' };
    } catch (error) {
      logger.error('清空集合失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 批量操作助手
  async batchUpsert(vectors, batchSize = 100) {
    try {
      const totalPoints = vectors.length;
      let successCount = 0;
      let failureCount = 0;

      logger.info(`开始批量插入 ${totalPoints} 个向量点，批次大小: ${batchSize}`);

      for (let i = 0; i < totalPoints; i += batchSize) {
        const batch = vectors.slice(i, i + batchSize);
        const batchNum = Math.floor(i / batchSize) + 1;
        const totalBatches = Math.ceil(totalPoints / batchSize);

        logger.info(`处理第 ${batchNum}/${totalBatches} 批次，包含 ${batch.length} 个向量点`);

        try {
          const result = await this.upsertPoints(batch);
          if (result.success) {
            successCount += batch.length;
            logger.info(`第 ${batchNum} 批次插入成功`);
          } else {
            failureCount += batch.length;
            logger.error(`第 ${batchNum} 批次插入失败:`, result.error);
          }
        } catch (batchError) {
          failureCount += batch.length;
          logger.error(`第 ${batchNum} 批次插入异常:`, batchError);
        }

        // 避免请求过快，添加短暂延迟
        if (batchNum < totalBatches) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      logger.info(`批量插入完成: 成功 ${successCount}，失败 ${failureCount}`);
      return {
        success: failureCount === 0,
        successCount,
        failureCount,
        total: totalPoints
      };
    } catch (error) {
      logger.error('批量插入失败:', error);
      return { success: false, error: error.message };
    }
  }
}

// 创建单例实例
const qdrantService = new QdrantService();

module.exports = qdrantService;