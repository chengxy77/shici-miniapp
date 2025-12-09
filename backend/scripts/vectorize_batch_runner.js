/**
 * 诗词内容向量化 - 坚固版批量跑批脚本
 * 修复版 2.0: 自动创建集合 + 修复写入失败导致的数据跳过问题
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { query } = require('../config/database');
const qdrantService = require('../config/qdrant'); // 确保这里导出了 client 或 createCollection
const logger = require('../utils/logger');
const axios = require('axios');

// ================= 配置区域 =================
const CONFIG = {
  BATCH_SIZE: 50,           // 每次处理条数
  CONCURRENCY: 5,           // 并发数
  MAX_RETRIES: 5,           // API重试次数
  BASE_DELAY: 1000,         
  CHECKPOINT_FILE: path.join(__dirname, 'checkpoint.json'),
  SLEEP_BETWEEN_BATCHES: 500,
  DOUBAO_EMBEDDING_MODEL: process.env.DOUBAO_EMBEDDING_MODEL || 'doubao-embedding-large',
  VECTOR_SIZE: 2048,        // 豆包模型维度
  COLLECTION_NAME: 'poems_collection'
};

let isShuttingDown = false;

class VectorizeRunner {
  constructor() {
    this.doubaoApiKey = process.env.DOUBAO_API_KEY;
    this.totalProcessed = 0;
    this.startTime = Date.now();
    
    if (!this.doubaoApiKey) throw new Error('缺少豆包API密钥');
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // --- 初始化：确保集合存在 ---
  async ensureCollection() {
    try {
      logger.info(`🔍 检查 Qdrant 集合: ${CONFIG.COLLECTION_NAME}`);
      
      // 尝试获取集合信息，如果不存在会抛错
      const result = await qdrantService.getCollection(CONFIG.COLLECTION_NAME);
      if (result.success) {
        logger.info('✅ 集合已存在');
        return;
      }

      // 如果不存在（或者 getCollection 返回 false），则创建
      logger.info(`🛠️ 集合不存在，正在创建 (维度: ${CONFIG.VECTOR_SIZE})...`);
      
      // 注意：这里假设 qdrantService 有 createCollection 方法
      // 如果没有，可能需要直接调用 qdrantService.client.createCollection
      // 这里为了兼容性，我们尝试调用 service 的方法，传入明确参数
      try {
          await qdrantService.createCollection(CONFIG.COLLECTION_NAME, CONFIG.VECTOR_SIZE);
          logger.info('✅ 集合创建成功');
      } catch (err) {
          // 如果是 "already exists" 错误，忽略
          if (err.message && err.message.includes('already exists')) {
              logger.info('✅ 集合已存在 (忽略创建错误)');
          } else {
              throw err;
          }
      }

    } catch (error) {
      // 如果是 404 Not Found，说明真的不存在，但在上面 getCollection 应该处理了
      // 这里主要捕获创建失败
      logger.warn('⚠️ 集合检查或创建过程中遇到问题:', error.message);
      // 尝试强行创建一次作为兜底
      try {
        await qdrantService.createCollection(CONFIG.COLLECTION_NAME, CONFIG.VECTOR_SIZE);
        logger.info('✅ 兜底创建集合成功');
      } catch (e) {
        logger.error('❌ 无法创建集合，请检查 Qdrant 连接或配置');
        throw e;
      }
    }
  }

  loadCheckpoint() {
    try {
      if (fs.existsSync(CONFIG.CHECKPOINT_FILE)) {
        const raw = fs.readFileSync(CONFIG.CHECKPOINT_FILE, 'utf8');
        const data = JSON.parse(raw);
        logger.info(`🔄 读取断点成功: 上次处理到 ID ${data.lastId}`);
        return Number(data.lastId) || 0;
      }
    } catch (e) {
      logger.warn('⚠️ 断点文件读取失败，从 ID 0 开始');
    }
    return 0;
  }

  saveCheckpoint(lastId) {
    if (isShuttingDown) return;
    try {
      const tempFile = `${CONFIG.CHECKPOINT_FILE}.tmp`;
      const data = JSON.stringify({
        lastId,
        updatedAt: new Date().toISOString(),
        totalProcessed: this.totalProcessed
      }, null, 2);
      fs.writeFileSync(tempFile, data);
      fs.renameSync(tempFile, CONFIG.CHECKPOINT_FILE);
    } catch (e) {
      logger.error('❌ 保存断点失败:', e.message);
    }
  }

  async generateEmbedding(text) {
    let retries = 0;
    while (retries < CONFIG.MAX_RETRIES) {
      try {
        const safeText = text.length > 3000 ? text.substring(0, 3000) : text;
        const response = await axios.post(
          'https://ark.cn-beijing.volces.com/api/v3/embeddings',
          {
            model: CONFIG.DOUBAO_EMBEDDING_MODEL,
            input: [safeText],
            encoding_format: "float"
          },
          {
            headers: {
              'Authorization': `Bearer ${this.doubaoApiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: 15000 
          }
        );
        if (response.data?.data?.[0]?.embedding) return response.data.data[0].embedding;
        throw new Error('API结构异常');
      } catch (error) {
        retries++;
        const status = error.response?.status;
        const isRateLimit = status === 429;
        const waitTime = CONFIG.BASE_DELAY * Math.pow(2, retries) + (isRateLimit ? 5000 : 0);
        
        if (retries >= CONFIG.MAX_RETRIES) return null;
        await this.sleep(waitTime);
      }
    }
  }

  prepareText(poem) {
    const parts = [];
    if (poem.title) parts.push(`《${poem.title}》`);
    if (poem.author_name) parts.push(poem.author_name);
    if (poem.content) parts.push(poem.content);
    if (poem.translation) parts.push(`译文：${poem.translation}`);
    if (poem.appreciation && poem.appreciation.length < 500) parts.push(`赏析：${poem.appreciation}`);
    return parts.join(' ');
  }

  async processBatch(startId) {
    let poems = [];
    try {
      // 这里的 SQL 已经修复，不会报错
      const sql = `
        SELECT id, title, author_name, dynasty_id, category_id,
               content, translation, appreciation
        FROM poetry.poems
        WHERE id > ? AND content IS NOT NULL AND content != ''
        ORDER BY id ASC
        LIMIT ${CONFIG.BATCH_SIZE}
      `;
      poems = await query(sql, [Number(startId)]);
    } catch (dbError) {
      logger.error('💥 数据库查询失败:', dbError.message);
      await this.sleep(5000);
      throw dbError; // 抛出异常，不要更新进度
    }

    if (poems.length === 0) return { lastId: startId, count: 0, stop: true };

    const currentBatchPoints = [];
    const maxIdInBatch = poems[poems.length - 1].id;

    // 并发生成向量
    for (let i = 0; i < poems.length; i += CONFIG.CONCURRENCY) {
      if (isShuttingDown) break;
      const chunk = poems.slice(i, i + CONFIG.CONCURRENCY);
      
      const promises = chunk.map(async (poem) => {
        try {
          const text = this.prepareText(poem);
          const vector = await this.generateEmbedding(text);
          
          if (vector) {
            return {
              id: parseInt(poem.id),
              vector: vector,
              payload: {
                poem_id: poem.id,
                title: poem.title,
                author_name: poem.author_name,
                dynasty_id: poem.dynasty_id,
                category_id: poem.category_id,
                content: poem.content ? poem.content.substring(0, 200) : '',
                created_at: new Date().toISOString()
              }
            };
          }
        } catch (err) {
          logger.error(`❌ ID ${poem.id} 处理出错:`, err.message);
        }
        return null;
      });

      const results = await Promise.all(promises);
      results.forEach(r => r && currentBatchPoints.push(r));
    }

    // 写入 Qdrant
    if (currentBatchPoints.length > 0 && !isShuttingDown) {
      try {
        const result = await qdrantService.upsertPoints(currentBatchPoints);
        
        // 【重要修复】如果写入失败，抛出异常，中断流程
        if (!result.success) {
          throw new Error(`Qdrant 写入返回失败: ${JSON.stringify(result.error)}`);
        }
        
        this.totalProcessed += currentBatchPoints.length;
      } catch (upsertError) {
        logger.error(`❌ Qdrant 写入严重错误 (停止运行以保护数据):`, upsertError.message);
        throw upsertError; // 【关键】抛出异常，让主循环捕获并退出，不要更新断点！
      }
    }

    poems = null;
    return { lastId: maxIdInBatch, count: currentBatchPoints.length, stop: false };
  }

  async run() {
    logger.info('🚀 坚固版向量化脚本启动');
    
    try {
      await query('SELECT 1');
      await qdrantService.testConnection();
      await this.ensureCollection(); // 【新增】确保集合存在
    } catch (e) {
      logger.error('❌ 启动检查失败:', e.message);
      process.exit(1);
    }

    // 建议手动修改 checkpoint.json 里的 lastId 回退一点，因为之前可能漏了数据
    let currentId = this.loadCheckpoint();
    logger.info('💡 提示: 如果之前报错 Not Found，建议去数据库或 checkpoint.json 把 ID 往回改几百，重新跑一遍漏掉的数据');

    while (!isShuttingDown) {
      const loopStart = Date.now();
      
      try {
        const { lastId, count, stop } = await this.processBatch(currentId);

        if (stop) {
          logger.info('🎉 所有数据处理完毕！');
          break;
        }

        // 只有成功了才更新 ID
        currentId = lastId;
        this.saveCheckpoint(currentId);

        const elapsed = Date.now() - this.startTime;
        const speed = (this.totalProcessed / (elapsed / 1000 / 60)).toFixed(1);
        const loopTime = Date.now() - loopStart;
        
        logger.info(`✅ 批次完成 | ID -> ${currentId} | 本次: ${count} | 总计: ${this.totalProcessed} | 速度: ${speed}条/分`);

        await this.sleep(CONFIG.SLEEP_BETWEEN_BATCHES);

      } catch (batchError) {
        logger.error('💥 批次处理发生致命错误，脚本停止:', batchError.message);
        process.exit(1); // 遇到 Qdrant 写入错误直接退出，人工排查
      }
    }

    logger.info('👋 脚本运行结束');
    setTimeout(() => process.exit(0), 1000);
  }
}

process.on('SIGINT', () => {
  console.log('\n🛑 正在停止...');
  isShuttingDown = true;
  setTimeout(() => process.exit(0), 5000);
});

if (require.main === module) {
  new VectorizeRunner().run();
}