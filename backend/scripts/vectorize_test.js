/**
 * 诗词内容向量化测试脚本
 * 修正版：移除错误的降维逻辑，适配豆包原生2048维向量
 */

require('dotenv').config();
const { query, end: closeDb } = require('../config/database'); // 假设database模块导出了关闭连接的方法，如果没有也没关系，最后process.exit会强制关闭
const qdrantService = require('../config/qdrant');
const logger = require('../utils/logger');
const axios = require('axios');

class VectorizeTest {
  constructor() {
    this.collectionName = 'poems_collection';
    this.doubaoApiKey = process.env.DOUBAO_API_KEY;
    this.doubaoBaseUrl = process.env.DOUBAO_BASE_URL;
    this.doubaoEmbeddingModel = process.env.DOUBAO_EMBEDDING_MODEL; 
    
    // 豆包 doubao-embedding-large 系列通常是 2048 维
    // 如果是 base 模型可能是 1024 维，请根据实际情况调整
    this.embeddingDimension = 2048; 

    if (!this.doubaoApiKey) {
      throw new Error('缺少豆包API密钥');
    }
  }

  /**
   * 使用豆包API生成文本向量
   */
  async generateDoubaoEmbedding(text) {
    try {
      const embeddingUrl = 'https://ark.cn-beijing.volces.com/api/v3/embeddings';

      // 截断过长的文本，防止超过模型token限制 (通常是4k-8k tokens)
      // 简单按字符截断，预留一部分余量
      const safeText = text.length > 3000 ? text.substring(0, 3000) : text;

      const response = await axios.post(
        embeddingUrl,
        {
          model: this.doubaoEmbeddingModel,
          input: [safeText],
          encoding_format: "float"
        },
        {
          headers: {
            'Authorization': `Bearer ${this.doubaoApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data && response.data.data && response.data.data[0]) {
        const embedding = response.data.data[0].embedding;
        logger.info(`豆包embedding成功，获取维度: ${embedding.length}`);
        
        // 【重要修改】直接返回原始向量，不要 slice
        return embedding;
      }

      throw new Error('无法从豆包API响应中提取向量');
    } catch (error) {
      logger.error('豆包向量化失败:', error.response?.data || error.message);
      throw error;
    }
  }

  async generateEmbedding(text) {
    return await this.generateDoubaoEmbedding(text);
  }

  prepareTextContent(poem) {
    // 保持原有逻辑不变
    let text = '';
    if (poem.title) text += `《${poem.title}》`;
    if (poem.author_name) text += ` ${poem.author_name}`;
    if (poem.content) text += ` ${poem.content}`;
    if (poem.translation) text += ` 译文：${poem.translation}`;
    if (poem.appreciation && poem.appreciation.length < 500) {
      text += ` 赏析：${poem.appreciation}`;
    }
    return text.trim();
  }

  async testConnections() {
    logger.info('开始测试数据库连接...');
    await query('SELECT 1 as test');
    logger.info('MySQL连接成功');

    const qdrantResult = await qdrantService.testConnection();
    if (!qdrantResult.success) throw new Error(qdrantResult.error);
    logger.info('Qdrant连接成功');

    // 【注意】这里调用 createCollection 时，需要确保它是按 2048 维创建的
    // 建议检查 qdrantService.createCollection 的实现
    // 如果该方法支持传参，建议修改为: await qdrantService.createCollection(this.collectionName, this.embeddingDimension);
    try {
        // 假设 service 内部有判断是否存在，不存在才创建的逻辑
        await qdrantService.createCollection(); 
        logger.info('Qdrant集合准备完成');
    } catch (e) {
        logger.warn('Qdrant集合创建/检查警告:', e.message);
    }
  }

  async testSingleVectorize() {
    try {
      logger.info('开始全量诗词数据向量化...');

      const poems = await query(`
        SELECT id, title, author_name, dynasty_id, category_id,
               content, translation, appreciation
        FROM poetry.poems
        WHERE content IS NOT NULL AND content != ''
      `);

      if (poems.length === 0) {
        logger.error('没有找到有效的诗词数据');
        return { success: false };
      }

      logger.info(`找到 ${poems.length} 条诗词数据，开始全量向量化...`);

      const points = [];
      let firstVector = null;
      let batchSize = 50; // 分批处理，避免一次性处理太多数据
      let processedCount = 0;

      // 分批生成向量，避免内存过大
      for (let batchStart = 0; batchStart < poems.length; batchStart += batchSize) {
        const batchEnd = Math.min(batchStart + batchSize, poems.length);
        const batch = poems.slice(batchStart, batchEnd);

        logger.info(`处理批次 ${Math.floor(batchStart/batchSize) + 1}: ID ${batch[0].id} - ${batch[batch.length-1].id}`);

        for (let i = 0; i < batch.length; i++) {
          const poem = batch[i];
          const textContent = this.prepareTextContent(poem);

          processedCount++;
          logger.info(`正在生成向量... ID: ${poem.id} (${processedCount}/${poems.length})`);

          const vector = await this.generateEmbedding(textContent);

          // 记录第一个向量的维度
          if (!firstVector) {
            firstVector = vector;
            this.embeddingDimension = vector.length;
            logger.info(`向量维度: ${vector.length}`);
          }

          // 验证向量数据
          const invalidVectorElements = vector.filter(v => typeof v !== 'number' || isNaN(v));
          if (invalidVectorElements.length > 0) {
            throw new Error(`向量包含非数字元素 (ID: ${poem.id})`);
          }

          const point = {
            id: parseInt(poem.id),
            vector: vector,
            payload: {
              poem_id: poem.id,
              title: poem.title,
              author_name: poem.author_name,
              dynasty_id: poem.dynasty_id,
              category_id: poem.category_id,
              content: poem.content ? poem.content.substring(0, 100) + '...' : '',
              embedding_type: 'doubao-full',
              created_at: new Date().toISOString()
            }
          };

          points.push(point);
        }

        // 每批次插入一次，避免数据丢失
        if (points.length >= batchSize) {
          logger.info(`插入批次向量数据 (${points.length} 个)到Qdrant...`);
          const insertResult = await qdrantService.upsertPoints(points);

          if (!insertResult.success) {
            if (insertResult.error && insertResult.error.includes('Wrong input vector dimension')) {
                logger.error('❌ 插入失败：维度不匹配。请删除 Qdrant 中的旧集合并重新运行，以便按新维度创建。');
            } else {
                logger.error('❌ 插入失败:', insertResult.error);
            }
            return { success: false, error: insertResult.error };
          }

          logger.info(`✅ 批次插入成功! 已处理 ${processedCount}/${poems.length} 条数据`);
          // 清空当前批次
          points.length = 0;
        }
      }

      // 处理剩余的数据
      if (points.length > 0) {
        logger.info(`插入最后一批向量数据 (${points.length} 个)到Qdrant...`);
        const insertResult = await qdrantService.upsertPoints(points);

        if (!insertResult.success) {
          if (insertResult.error && insertResult.error.includes('Wrong input vector dimension')) {
              logger.error('❌ 插入失败：维度不匹配。请删除 Qdrant 中的旧集合并重新运行，以便按新维度创建。');
          } else {
              logger.error('❌ 插入失败:', insertResult.error);
          }
          return { success: false, error: insertResult.error };
        }
      }

      logger.info(`✅ 全量写入成功! 共处理 ${poems.length} 条诗词数据`);
      return { success: true, count: poems.length };

    } catch (error) {
      logger.error('全量向量化失败:', error);
      return { success: false, error: error.message };
    }
  }

  async run() {
    try {
      await this.testConnections();
      await this.testSingleVectorize();
      // 完成后退出
      setTimeout(() => process.exit(0), 1000);
    } catch (error) {
      logger.error('Fatal Error:', error);
      process.exit(1);
    }
  }
}

if (require.main === module) {
  new VectorizeTest().run();
}

module.exports = VectorizeTest;