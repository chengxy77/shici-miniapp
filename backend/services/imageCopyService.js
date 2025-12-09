const qdrantService = require('../config/qdrant');
const aiService = require('./aiService');
const logger = require('../utils/logger');
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

// 内存存储+文件持久化（临时解决方案）
const memoryStore = new Map();
const STORAGE_FILE = path.join(__dirname, '../temp_storage.json');

// 初始化时加载已存储的数据
async function loadStorage() {
  try {
    const data = await fs.readFile(STORAGE_FILE, 'utf8');
    const records = JSON.parse(data);
    for (const [key, value] of Object.entries(records)) {
      memoryStore.set(key, value);
    }
    logger.info(`[文件系统] 从临时文件 ${STORAGE_FILE} 加载了 ${memoryStore.size} 条记录`);

    // 详细记录每个记录的状态
    let processingCount = 0;
    let successCount = 0;
    let failedCount = 0;
    for (const [uploadId, record] of memoryStore.entries()) {
      if (record.status === 1) processingCount++;
      else if (record.status === 2) successCount++;
      else if (record.status === 3) failedCount++;

      logger.info(`[文件系统] 记录 ${uploadId}: 状态=${record.status}, 文件=${record.image_url}`);
    }
    logger.info(`[文件系统] 状态统计: 处理中=${processingCount}, 成功=${successCount}, 失败=${failedCount}`);

  } catch (error) {
    logger.info(`[文件系统] 临时存储文件 ${STORAGE_FILE} 不存在，使用空存储`);
  }
}

// 保存数据到临时文件
async function saveStorage() {
  try {
    const records = {};
    for (const [key, value] of memoryStore.entries()) {
      records[key] = value;
    }
    await fs.writeFile(STORAGE_FILE, JSON.stringify(records, null, 2), 'utf8');
    logger.info(`[文件系统] 保存了 ${memoryStore.size} 条记录到临时文件 ${STORAGE_FILE}`);

    // 记录文件大小信息
    const stats = await fs.stat(STORAGE_FILE);
    logger.info(`[文件系统] 临时文件大小: ${Math.round(stats.size / 1024)}KB`);

  } catch (error) {
    logger.error('[文件系统] 保存临时存储失败:', error);
  }
}

// 启动时加载
loadStorage().catch(console.error);

class ImageCopyService {
  constructor() {
    this.uploadPath = process.env.UPLOAD_PATH || './uploads';
    this.maxFileSize = parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024;
    this.allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  }

  // 处理图片上传和文案生成
  async processImageUpload(file, userId) {
    try {
      // 1. 验证文件
      this.validateFile(file);

      // 2. 生成唯一文件名和路径
      const fileName = this.generateFileName(file);
      const filePath = path.join(this.uploadPath, fileName);

      // 3. 确保上传目录存在
      await fs.mkdir(this.uploadPath, { recursive: true });

      // 4. 保存文件
      await fs.writeFile(filePath, file.buffer);

      // 5. 创建上传记录
      const uploadRecord = {
        user_id: userId,
        image_url: `/uploads/${fileName}`,
        image_path: filePath,
        file_size: file.size,
        file_format: file.originalname.split('.').pop().toLowerCase(),
        status: 1, // 处理中
        create_time: new Date(),
        update_time: new Date()
      };

      // 6. 插入数据库（这里需要实际的数据库操作）
      const uploadId = await this.insertUploadRecord(uploadRecord);

      logger.info(`[文件系统] 创建上传记录: uploadId=${uploadId}, 文件=${filePath}`);

      // 7. 异步处理图片识别和文案生成
      this.processImageAsync(uploadId, filePath).catch(error => {
        logger.error(`[文件系统] 异步处理图片失败，uploadId=${uploadId}:`, error);
      });

      return {
        success: true,
        upload_id: uploadId,
        image_url: uploadRecord.image_url,
        status: 'processing'
      };

    } catch (error) {
      logger.error('图片上传处理失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 异步处理图片识别和文案生成
  async processImageAsync(uploadId, filePath) {
    try {
      logger.info(`[AI处理] 开始处理图片，uploadId: ${uploadId}, 文件: ${filePath}`);

      // 1. AI图片识别
      logger.info(`[AI处理] 步骤1/4: 开始AI图片识别`);
      const imageDescription = await this.analyzeImage(filePath);
      logger.info(`[AI处理] 步骤1/4: AI图片识别完成，内容: ${JSON.stringify(imageDescription).substring(0, 200)}...`);

      // 2. 生成查询向量
      logger.info(`[AI处理] 步骤2/4: 开始生成文本向量`);
      const queryVector = await this.generateQueryVector(imageDescription);
      logger.info(`[AI处理] 步骤2/4: 文本向量生成完成，维度: ${queryVector ? queryVector.length : 'null'}`);

      // 3. 向量搜索匹配诗词
      logger.info(`[AI处理] 步骤3/4: 开始向量搜索匹配诗词`);
      const matchedPoems = await this.searchSimilarPoems(queryVector);
      logger.info(`[AI处理] 步骤3/4: 诗词搜索完成，匹配数量: ${matchedPoems ? matchedPoems.length : 0}`);

      // 4. 生成文案
      logger.info(`[AI处理] 步骤4/4: 开始生成文案`);
      const generatedCopy = await this.generateCopywriting(imageDescription, matchedPoems);
      logger.info(`[AI处理] 步骤4/4: 文案生成完成: ${generatedCopy.substring(0, 100)}...`);

      // 5. 更新数据库记录
      logger.info(`[文件系统] 更新上传记录为成功状态，uploadId: ${uploadId}`);
      await this.updateUploadRecord(uploadId, {
        ai_description: JSON.stringify(imageDescription),
        embedding_vector: JSON.stringify(queryVector),
        match_result: JSON.stringify(matchedPoems),
        generated_copy: generatedCopy,
        status: 2, // 成功
        update_time: new Date()
      });

      logger.info(`[AI处理] 图片处理完成，uploadId: ${uploadId}, 状态: 成功`);

    } catch (error) {
      logger.error(`[AI处理] 图片处理失败，uploadId: ${uploadId}`, error);

      // 更新错误状态
      logger.info(`[文件系统] 更新上传记录为失败状态，uploadId: ${uploadId}`);
      await this.updateUploadRecord(uploadId, {
        status: 3, // 失败
        error_message: error.message,
        update_time: new Date()
      });

      logger.error(`[AI处理] 错误状态已更新，uploadId: ${uploadId}, 错误: ${error.message}`);
    }
  }

  // AI图片识别（调用真正的AI服务）
  async analyzeImage(filePath) {
    try {
      // 读取图片文件并转换为base64
      const imageBuffer = await fs.readFile(filePath);
      const imageBase64 = imageBuffer.toString('base64');
      const mimeType = this.getMimeType(filePath);
      const imageDataUrl = `data:${mimeType};base64,${imageBase64}`;

      logger.info('开始AI图片识别，文件路径:', filePath);

      // 调用真正的AI服务（doubao-seed-1.6模型）
      const imageDescription = await aiService.analyzeImage(imageDataUrl);

      logger.info('AI图片识别完成:', imageDescription);
      return imageDescription;

    } catch (error) {
      logger.error('图片识别失败:', error);
      throw new Error('图片识别服务暂时不可用');
    }
  }

  // 获取图片MIME类型
  getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png'
    };
    return mimeTypes[ext] || 'image/jpeg';
  }

  // 生成查询向量
  async generateQueryVector(imageDescription) {
    try {
      // 构建查询文本
      const queryText = [
        imageDescription.content,
        imageDescription.mood,
        imageDescription.lighting,
        imageDescription.colors,
        imageDescription.scene,
        imageDescription.elements.join(' ')
      ].join(' ');

      // 调用真正的文本向量化服务（doubao-embedding-large-text-250515模型）
      return await aiService.generateTextVector(queryText);
    } catch (error) {
      logger.error('生成查询向量失败:', error);
      throw new Error('向量化服务暂时不可用');
    }
  }

  // 向量搜索匹配诗词
  async searchSimilarPoems(queryVector) {
    try {
      const searchResult = await qdrantService.searchVectors(queryVector, {
        limit: 3,
        score_threshold: 0.6,
        with_payload: true
      });

      if (!searchResult.success) {
        throw new Error(searchResult.error);
      }

      return searchResult.data.map(result => ({
        poem_id: result.payload.poem_id,
        title: result.payload.title,
        author: result.payload.author,
        content: result.payload.content,
        tags: result.payload.tags,
        dynasty: result.payload.dynasty,
        difficulty_level: result.payload.difficulty_level,
        similarity: result.score
      }));

    } catch (error) {
      logger.error('诗词搜索失败:', error);
      // 返回一些默认诗词
      return this.getDefaultPoems();
    }
  }

  // 生成文案
  async generateCopywriting(imageDescription, matchedPoems) {
    try {
      if (matchedPoems.length === 0) {
        return '暂无匹配的诗词，请尝试其他图片。';
      }

      // 选择最匹配的诗词
      const bestMatch = matchedPoems[0];
      const poemLines = bestMatch.content.split(/[，。]/).filter(line => line.trim());

      if (poemLines.length === 0) {
        return '暂无合适的诗句匹配。';
      }

      // 选择最佳诗句
      const bestLine = poemLines[Math.floor(poemLines.length / 2)];

      // 生成文案
      const copywritingTemplates = [
        `与其说'生活很累'，不如借用${bestMatch.author_name || bestMatch.title}的这句"${bestLine}"。在这${imageDescription.mood}的${imageDescription.scene}中，每个人都有自己的故事，每个转角都可能遇到意想不到的风景。`,
        `当你感受到${imageDescription.mood}时，想起${bestMatch.author_name || bestMatch.title}的"${bestLine}"。在这个${imageDescription.lighting}的${imageDescription.colors}时刻，让我们停下来，感受生活中的诗意。`,
        `生活就像${bestMatch.author_name || bestMatch.title}笔下的"${bestLine}"，在${imageDescription.scene}的${imageDescription.mood}中，我们总能找到属于自己的那份宁静与美好。`
      ];

      return copywritingTemplates[Math.floor(Math.random() * copywritingTemplates.length)];

    } catch (error) {
      logger.error('文案生成失败:', error);
      return '文案生成失败，请稍后重试。';
    }
  }

  // 获取处理结果
  async getProcessResult(uploadId) {
    try {
      const record = await this.getUploadRecord(uploadId);

      if (!record) {
        return { success: false, error: '记录不存在' };
      }

      return {
        success: true,
        upload_id: uploadId,
        status: record.status,
        image_url: record.image_url,
        ai_description: record.ai_description ? JSON.parse(record.ai_description) : null,
        match_result: record.match_result ? JSON.parse(record.match_result) : [],
        generated_copy: record.generated_copy,
        error_message: record.error_message,
        create_time: record.create_time,
        update_time: record.update_time
      };

    } catch (error) {
      logger.error('获取处理结果失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 获取用户历史记录
  async getUserHistory(userId, page = 1, limit = 20) {
    try {
      // 这里应该实现分页查询数据库
      // 目前返回模拟数据
      return {
        success: true,
        total: 0,
        list: [],
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: 0,
          total_pages: 0,
          has_next: false,
          has_prev: false
        }
      };
    } catch (error) {
      logger.error('获取用户历史失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 文件验证
  validateFile(file) {
    if (!file) {
      throw new Error('没有上传文件');
    }

    if (!this.allowedTypes.includes(file.mimetype)) {
      throw new Error('仅支持JPG、PNG格式的图片');
    }

    if (file.size > this.maxFileSize) {
      throw new Error(`图片大小不能超过${Math.round(this.maxFileSize / 1024 / 1024)}MB`);
    }
  }

  // 生成文件名
  generateFileName(file) {
    const timestamp = Date.now();
    const random = crypto.randomBytes(8).toString('hex');
    const extension = file.originalname.split('.').pop().toLowerCase();
    return `${timestamp}_${random}.${extension}`;
  }

  // 模拟向量生成
  mockEmbedding(text) {
    const vector = [];
    const seed = text.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

    for (let i = 0; i < 1536; i++) {
      vector.push(Math.sin(seed + i * 0.1) * 0.5 + 0.5);
    }

    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    return vector.map(val => val / magnitude);
  }

  // 获取默认诗词
  getDefaultPoems() {
    return [
      {
        poem_id: 1,
        title: '静夜思',
        author: '李白',
        content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。',
        tags: '思乡,月亮,夜晚',
        dynasty: '唐',
        difficulty_level: 1,
        similarity: 0.8
      },
      {
        poem_id: 2,
        title: '春晓',
        author: '孟浩然',
        content: '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。',
        tags: '春天,自然,田园',
        dynasty: '唐',
        difficulty_level: 1,
        similarity: 0.7
      }
    ];
  }

  // 以下方法需要实际的数据库实现
  async insertUploadRecord(record) {
    // 临时内存存储实现 + 文件持久化
    const uploadId = Math.floor(Math.random() * 100000).toString();
    record.upload_id = uploadId;
    record.status = 1; // 处理中
    record.create_time = new Date();
    record.update_time = new Date();

    memoryStore.set(uploadId, record);
    await saveStorage(); // 保存到文件
    logger.info(`[文件系统] 插入上传记录: uploadId=${uploadId}, user_id=${record.user_id}, 文件=${record.image_url}, 状态=处理中`);
    logger.debug(`[文件系统] 记录详情: ${JSON.stringify(record, null, 2)}`);
    return uploadId;
  }

  async updateUploadRecord(uploadId, updates) {
    // 临时内存存储实现 + 文件持久化
    const record = memoryStore.get(uploadId);
    if (record) {
      const oldStatus = record.status;
      Object.assign(record, updates);
      record.update_time = new Date();

      // 状态变化日志
      let statusText = '未知';
      if (record.status === 1) statusText = '处理中';
      else if (record.status === 2) statusText = '成功';
      else if (record.status === 3) statusText = '失败';

      memoryStore.set(uploadId, record);
      await saveStorage(); // 保存到文件

      logger.info(`[文件系统] 更新记录: uploadId=${uploadId}, 状态从${oldStatus}变为${record.status}(${statusText})`);

      // 记录关键字段
      if (updates.ai_description) logger.info(`[文件系统] AI描述已保存，长度: ${updates.ai_description.length}`);
      if (updates.match_result) logger.info(`[文件系统] 匹配结果已保存，数量: ${JSON.parse(updates.match_result).length}`);
      if (updates.generated_copy) logger.info(`[文件系统] 生成的文案已保存: ${updates.generated_copy.substring(0, 50)}...`);
      if (updates.error_message) logger.error(`[文件系统] 错误信息已保存: ${updates.error_message}`);

      return true;
    }
    logger.warn(`[文件系统] 更新记录失败，记录不存在: uploadId=${uploadId}`);
    return false;
  }

  async getUploadRecord(uploadId) {
    // 临时内存存储实现
    const record = memoryStore.get(uploadId);
    if (record) {
      let statusText = '未知';
      if (record.status === 1) statusText = '处理中';
      else if (record.status === 2) statusText = '成功';
      else if (record.status === 3) statusText = '失败';

      logger.info(`[文件系统] 获取记录: uploadId=${uploadId}, 状态=${record.status}(${statusText}), 文件=${record.image_url}`);
      logger.info(`[文件系统] 字段状态: AI描述=${!!record.ai_description}, 匹配结果=${!!record.match_result}, 生成文案=${!!record.generated_copy}, 错误信息=${!!record.error_message}`);
      return record;
    }
    logger.warn(`[文件系统] 获取记录失败，记录不存在: uploadId=${uploadId}`);
    return null;
  }
}

module.exports = new ImageCopyService();