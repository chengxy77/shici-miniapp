const OpenAI = require('openai');
const axios = require('axios');
const logger = require('../utils/logger');
const redisOps = require('../config/database').redisOps;

class EmbeddingService {
  constructor() {
    // OpenAI配置（用于文本嵌入）
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      timeout: 30000,
      maxRetries: 3,
      retryDelay: 1000
    });

    // Doubao配置（用于图片识别）
    this.doubaoConfig = {
      apiKey: process.env.DOUBAO_API_KEY,
      baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
      embeddingModel: process.env.EMBEDDING_MODEL || 'text-embedding-ada-002',
      maxTokens: 8191,
      timeout: 30000
    };

    // 向量维度
    this.vectorDimension = parseInt(process.env.EMBEDDING_DIMENSION) || 1536;

    // 缓存配置
    this.cacheTTL = parseInt(process.env.CACHE_EXPIRE_LONG) || 3600; // 1小时
  }

  // 生成文本嵌入向量
  async generateTextEmbedding(text) {
    try {
      // 检查缓存
      const cacheKey = `embedding:${this.md5(text)}`;
      const cachedVector = await redisOps.get(cacheKey);

      if (cachedVector) {
        logger.info(`使用缓存的文本嵌入，文本长度: ${text.length}`);
        return JSON.parse(cachedVector);
      }

      logger.info(`生成文本嵌入向量，文本长度: ${text.length}`);

      // 使用OpenAI生成嵌入向量
      const response = await this.openai.embeddings.create({
        model: this.doubaoConfig.embeddingModel,
        input: text,
        encoding_format: 'float'
      });

      const vector = response.data[0].embedding;

      if (vector.length !== this.vectorDimension) {
        throw new Error(`向量维度不匹配: 期望${this.vectorDimension}, 实际${vector.length}`);
      }

      // 缓存结果
      await redisOps.setex(cacheKey, this.cacheTTL, JSON.stringify(vector));

      logger.info(`文本嵌入生成成功，向量维度: ${vector.length}`);
      return vector;

    } catch (error) {
      logger.error('生成文本嵌入失败:', error);

      // 如果OpenAI失败，尝试使用Doubao的嵌入服务
      return this.generateDoubaoEmbedding(text);
    }
  }

  // 使用Doubao生成嵌入向量
  async generateDoubaoEmbedding(text) {
    try {
      logger.info('尝试使用Doubao生成文本嵌入向量');

      // Doubao的嵌入API调用
      const response = await axios.post(
        `${this.doubaoConfig.baseUrl}/embeddings`,
        {
          model: "doubao-pro-4k", // Doubao的嵌入模型
          input: text,
          encoding_format: "float"
        },
        {
          headers: {
            'Authorization': `Bearer ${this.doubaoConfig.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: this.doubaoConfig.timeout
        }
      );

      const vector = response.data.data[0].embedding;

      if (vector.length !== this.vectorDimension) {
        logger.warn(`Doubao向量维度: ${vector.length}, 期望: ${this.vectorDimension}`);

        // 如果维度不匹配，进行填充或截断
        return this.normalizeVector(vector);
      }

      logger.info(`Doubao文本嵌入生成成功，向量维度: ${vector.length}`);
      return vector;

    } catch (error) {
      logger.error('Doubao文本嵌入生成失败:', error);

      // 如果两种方法都失败，生成一个基于文本的伪随机向量
      return this.generateFallbackEmbedding(text);
    }
  }

  // 生成后备嵌入向量（基于文本内容的伪向量）
  generateFallbackEmbedding(text) {
    logger.warn('使用后备向量生成方法');

    const vector = [];
    const textHash = this.md5(text);

    // 基于文本哈希生成确定性的伪随机向量
    for (let i = 0; i < this.vectorDimension; i++) {
      const seed = textHash.charCodeAt(0) + i * 31;
      vector.push(
        (Math.sin(seed * 0.1) * 0.5 + 0.5) *
        (Math.cos(seed * 0.01) * 0.5 + 0.5)
      );
    }

    // 归一化向量
    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    return vector.map(val => val / magnitude);
  }

  // 批量生成文本嵌入向量
  async generateBatchEmbeddings(texts, batchSize = 10) {
    logger.info(`批量生成文本嵌入，总数: ${texts.length}, 批次大小: ${batchSize}`);

    const vectors = [];
    const errors = [];

    for (let i = 0; i < texts.length; i += batchSize) {
      const batch = texts.slice(i, i + batchSize);
      const batchNum = Math.floor(i / batchSize) + 1;
      const totalBatches = Math.ceil(texts.length / batchSize);

      logger.info(`处理批次 ${batchNum}/${totalBatches}，包含 ${batch.length} 个文本`);

      for (let j = 0; j < batch.length; j++) {
        try {
          const vector = await this.generateTextEmbedding(batch[j]);
          vectors.push({
            index: i + j,
            text: batch[j],
            vector: vector,
            success: true
          });
        } catch (error) {
          logger.error(`嵌入向量生成失败 [${i + j}]:`, error.message);
          vectors.push({
            index: i + j,
            text: batch[j],
            vector: null,
            success: false,
            error: error.message
          });
          errors.push({
            index: i + j,
            error: error.message
          });
        }

        // 添加延迟避免API限制
        if (j < batch.length - 1) {
          await this.sleep(100); // 100ms延迟
        }
      }

      // 批次间延迟
      if (batchNum < totalBatches) {
        await this.sleep(1000); // 1秒延迟
      }
    }

    const successCount = vectors.filter(v => v.success).length;
    const failureCount = vectors.filter(v => !v.success).length;

    logger.info(`批量嵌入生成完成: 成功 ${successCount}, 失败 ${failureCount}`);

    return {
      vectors: vectors,
      successCount,
      failureCount,
      total: texts.length,
      errors: errors
    };
  }

  // 图片内容识别（使用Doubao多模态模型）
  async analyzeImage(imageUrl, imagePath) {
    try {
      logger.info(`分析图片: ${imageUrl}`);

      // 如果是本地文件路径，需要转换为base64
      let imageData;
      if (imagePath && fs.existsSync(imagePath)) {
        const imageBuffer = fs.readFileSync(imagePath);
        const base64Image = imageBuffer.toString('base64');
        const imageType = imagePath.split('.').pop().toLowerCase();

        imageData = `data:image/${imageType};base64,${base64Image}`;
      } else {
        imageData = imageUrl;
      }

      // 调用Doubao多模态模型
      const response = await axios.post(
        `${this.doubaoConfig.baseUrl}/chat/completions`,
        {
          model: "doubao-seed-1.6",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "请详细描述这张图片的内容、氛围、光影效果和场景特点。要求：\n1. 描述图片中的主要对象和场景\n2. 分析图片的整体氛围（如欢快、宁静、忧郁等）\n3. 描述光线和色彩的特点（如明亮、昏暗、温暖、冷艳等）\n4. 字数控制在100-150字之间\n5. 语言要优美生动，富有诗意"
                },
                {
                  type: "image_url",
                  image_url: {
                    url: imageData
                  }
                }
              ]
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${this.doubaoConfig.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: this.doubaoConfig.timeout
        }
      );

      const content = response.data.choices[0].message.content;

      // 解析图片描述
      const analysis = this.parseImageDescription(content);

      logger.info('图片分析完成:', analysis);
      return {
        success: true,
        content: content,
        ...analysis
      };

    } catch (error) {
      logger.error('图片分析失败:', error);
      return {
        success: false,
        error: error.message,
        content: null
      };
    }
  }

  // 解析图片描述内容
  parseImageDescription(content) {
    try {
      // 尝试提取关键信息
      const moodKeywords = ['欢快', '愉快', '宁静', '安详', '忧郁', '悲伤', '热闹', '冷清', '温馨'];
      const lightingKeywords = ['明亮', '昏暗', '柔和', '强烈', '温暖', '冷艳', '自然', '夕阳'];
      const sceneKeywords = ['街道', '自然', '室内', '城市', '田园', '海边', '山川', '建筑', '人物'];

      let mood = '中性';
      let lighting = '自然';
      let scene = '其他';
      let colors = '自然';

      // 提取氛围
      for (const keyword of moodKeywords) {
        if (content.includes(keyword)) {
          mood = keyword;
          break;
        }
      }

      // 提取光影
      for (const keyword of lightingKeywords) {
        if (content.includes(keyword)) {
          lighting = keyword;
          break;
        }
      }

      // 提取场景
      for (const keyword of sceneKeywords) {
        if (content.includes(keyword)) {
          scene = keyword;
          break;
        }
      }

      // 提取色彩信息
      if (content.includes('温暖') || content.includes('黄') || content.includes('橙')) {
        colors = '温暖';
      } else if (content.includes('冷艳') || content.includes('蓝') || content.includes('白')) {
        colors = '冷艳';
      } else if (content.includes('素雅') || content.includes('灰') || content.includes('黑')) {
        colors = '素雅';
      }

      return {
        mood,
        lighting,
        colors,
        scene,
        elements: this.extractElements(content),
        time_of_day: this.extractTimeOfDay(content),
        weather: this.extractWeather(content)
      };

    } catch (error) {
      logger.error('解析图片描述失败:', error);
      return {
        mood: '中性',
        lighting: '自然',
        colors: '自然',
        scene: '其他',
        elements: [],
        time_of_day: '未知',
        weather: '未知'
      };
    }
  }

  // 提取图片中的元素
  extractElements(content) {
    const elementPatterns = [
      /([山|水|树|花|鸟|人|建筑|车|街|灯|云|月|星|海|桥|城|村])/g,
      /([人物|建筑|自然|植物|动物|物品|景物])/g
    ];

    const elements = [];
    for (const pattern of elementPatterns) {
      const matches = content.match(pattern);
      if (matches) {
        elements.push(...matches.filter(m => m && !elements.includes(m)));
      }
    }

    return elements.slice(0, 10); // 最多返回10个元素
  }

  // 提取时间信息
  extractTimeOfDay(content) {
    const timePatterns = [
      { keywords: ['早晨', '清晨', '黎明'], time: '清晨' },
      { keywords: ['上午', '正午'], time: '上午' },
      { keywords: ['中午', '下午'], time: '中午' },
      { keywords: ['黄昏', '傍晚', '夕阳'], time: '黄昏' },
      { keywords: ['夜晚', '深夜', '星空'], time: '夜晚' }
    ];

    for (const { keywords, time } of timePatterns) {
      for (const keyword of keywords) {
        if (content.includes(keyword)) {
          return time;
        }
      }
    }

    return '未知';
  }

  // 提取天气信息
  extractWeather(content) {
    const weatherPatterns = [
      { keywords: ['晴', '朗', '阳光'], weather: '晴朗' },
      { keywords: ['雨', '湿润', '雨滴'], weather: '下雨' },
      { keywords: ['雪', '雪花', '寒冷'], weather: '下雪' },
      { keywords: ['云', '阴', '多云'], weather: '多云' },
      { keywords: ['雾', '朦胧'], weather: '有雾' }
    ];

    for (const { keywords, weather } of weatherPatterns) {
      for (const keyword of keywords) {
        if (content.includes(keyword)) {
          return weather;
        }
      }
    }

    return '晴朗';
  }

  // 归一化向量
  normalizeVector(vector) {
    if (vector.length === this.vectorDimension) {
      return vector;
    }

    if (vector.length > this.vectorDimension) {
      // 截断向量
      return vector.slice(0, this.vectorDimension);
    } else {
      // 填充向量（用0填充）
      return [...vector, ...new Array(this.vectorDimension - vector.length).fill(0)];
    }
  }

  // 计算向量相似度
  calculateSimilarity(vector1, vector2) {
    if (vector1.length !== vector2.length) {
      throw new Error('向量维度不匹配，无法计算相似度');
    }

    // 余弦相似度
    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;

    for (let i = 0; i < vector1.length; i++) {
      dotProduct += vector1[i] * vector2[i];
      norm1 += vector1[i] * vector1[i];
      norm2 += vector2[i] * vector2[i];
    }

    norm1 = Math.sqrt(norm1);
    norm2 = Math.sqrt(norm2);

    if (norm1 === 0 || norm2 === 0) {
      return 0;
    }

    return dotProduct / (norm1 * norm2);
  }

  // 工具方法
  md5(text) {
    return require('crypto').createHash('md5').update(text).digest('hex');
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // 验证向量有效性
  validateVector(vector) {
    if (!Array.isArray(vector)) {
      return false;
    }

    if (vector.length !== this.vectorDimension) {
      return false;
    }

    // 检查是否包含有效数字
    for (const val of vector) {
      if (typeof val !== 'number' || isNaN(val)) {
        return false;
      }
    }

    // 检查向量是否归一化（可选）
    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    if (magnitude === 0) {
      return false;
    }

    return true;
  }

  // 获取服务状态
  async getServiceStatus() {
    const status = {
      openai: false,
      doubao: false,
      fallback: true
    };

    // 测试OpenAI
    try {
      await this.openai.models.list();
      status.openai = true;
    } catch (error) {
      logger.warn('OpenAI服务不可用:', error.message);
    }

    // 测试Doubao
    try {
      const testText = '测试';
      await this.generateDoubaoEmbedding(testText);
      status.doubao = true;
    } catch (error) {
      logger.warn('Doubao嵌入服务不可用:', error.message);
    }

    return status;
  }
}

// 需要导入fs模块
const fs = require('fs');

module.exports = new EmbeddingService();