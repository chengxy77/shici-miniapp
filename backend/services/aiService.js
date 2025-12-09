const axios = require('axios');
const crypto = require('crypto');
const logger = require('../utils/logger');
const cacheService = require('../services/cacheService');

class AIService {
  constructor() {
    // 根据文档配置的模型
    this.visionModel = process.env.DOUBAO_MODEL; // 多模态模型，用于图片识别
    this.embeddingModel = process.env.DOUBAO_EMBEDDING_MODEL; // 文本向量化模型
    this.textModel = process.env.DOUBAO_MODEL; // 文案生成模型

    // API配置（使用现有的环境变量配置）
    this.baseURL = process.env.DOUBAO_BASE_URL;
    this.apiKey = process.env.DOUBAO_API_KEY;
    this.appID = process.env.WECHAT_APP_ID;

    // 创建axios实例
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 60000, // 增加到60秒超时
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * 图片分析 - 使用doubao-seed-1.6模型
   * @param {string} imageUrl 图片URL或Base64数据
   * @returns {Object} 图片分析结果
   */
  async analyzeImage(imageUrl) {
    try {
      logger.info(`[AI服务] 开始图片分析，模型: ${this.visionModel}, API: ${this.baseURL}`);

      // 检查缓存
      const cacheKey = `image_analysis:${this.md5(imageUrl)}`;
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        logger.info(`[AI服务] 使用图片分析缓存结果，缓存Key: ${cacheKey}`);
        return cached;
      }

      const prompt = `请详细描述这张图片的内容、氛围和光影效果。

要求：
1. 描述图片中的主要内容和场景
2. 分析图片的整体氛围和情感色调
3. 描述光线和色彩的特点
4. 字数控制在100-150字之间
5. 语言要优美生动，富有诗意

请按以下JSON格式返回：
{
  "content": "图片内容的详细描述",
  "mood": "氛围描述（如：宁静、欢快、忧郁、温馨等）",
  "lighting": "光线描述（如：明亮、昏暗、柔和、温暖等）",
  "colors": "色彩描述（如：温暖、冷艳、素雅、绚丽等）",
  "scene": "场景描述（如：自然、城市、室内、街道等）",
  "elements": ["元素1", "元素2", "元素3"],
  "time_of_day": "时间段描述（如：清晨、黄昏、夜晚等）",
  "weather": "天气描述（如：晴朗、阴天、雨天等）"
}`;

      const requestData = {
        model: this.visionModel,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: prompt
              },
              {
                type: 'image_url',
                image_url: {
                  url: imageUrl
                }
              }
            ]
          }
        ],
        max_tokens: 500,
        temperature: 0.7
      };

      logger.info(`[AI服务] 发送图片分析请求，URL长度: ${imageUrl.length}, 最大Token: 500`);

      // 添加详细的请求和响应日志
      logger.info(`[AI服务] 请求详情 - 模型: ${this.visionModel}, 超时: 60s`);
      logger.debug(`[AI服务] 请求数据: ${JSON.stringify(requestData, null, 2)}`);

      const response = await this.client.post('/chat/completions', requestData);

      if (!response.data || !response.data.choices || response.data.choices.length === 0) {
        logger.error(`[AI服务] HTTP错误 - 状态码: ${response.status}, 无响应数据`);
        throw new Error('AI图片分析响应格式错误');
      }

      const content = response.data.choices[0].message.content;

      // 检查响应内容是否为空
      if (!content || content.trim().length === 0) {
        logger.error(`[AI服务] HTTP错误 - 状态码: ${response.status}, 响应内容为空`);
        throw new Error('AI图片分析响应为空内容');
      }
      logger.info(`[AI服务] 收到AI分析响应，内容长度: ${content.length}`);

      // 解析JSON响应
      let analysisResult;
      try {
        analysisResult = JSON.parse(content);
        logger.info(`[AI服务] JSON解析成功，字段数量: ${Object.keys(analysisResult).length}`);
      } catch (parseError) {
        logger.warn(`[AI服务] AI返回非JSON格式，使用文本解析，错误: ${parseError.message}`);
        analysisResult = this.parseTextDescription(content);
      }

      // 验证必要字段
      analysisResult = this.validateAndFillAnalysis(analysisResult);

      // 缓存结果（2小时）
      await cacheService.set(cacheKey, analysisResult, 7200);

      logger.info(`[AI服务] 图片AI分析完成，缓存Key: ${cacheKey}`);
      return analysisResult;

    } catch (error) {
      logger.error(`[AI服务] AI图片分析失败，URL: ${imageUrl.substring(0, 100)}...`, error);

      // 详细错误信息记录
      if (error.response) {
        const statusCode = error.response.status;
        const errorData = error.response.data;
        logger.error(`[AI服务] HTTP错误状态码: ${statusCode}`);
        logger.error(`[AI服务] 错误详情: ${JSON.stringify(errorData)}`);

        if (statusCode === 429) {
          logger.error(`[AI服务] 请求频率超限，请稍后重试`);
          throw new Error('AI服务请求过于频繁，请稍后重试');
        } else if (statusCode === 401) {
          logger.error(`[AI服务] API密钥认证失败`);
          throw new Error('AI服务认证失败，请检查配置');
        } else if (statusCode === 400) {
          logger.error(`[AI服务] 图片内容不适合分析`);
          throw new Error('图片内容不适合分析，请更换其他图片');
        } else {
          logger.error(`[AI服务] 未知HTTP错误: ${statusCode}`);
          throw new Error(`AI服务HTTP错误: ${statusCode}`);
        }
      } else if (error.code === 'ECONNREFUSED') {
        logger.error(`[AI服务] 网络连接被拒绝`);
        throw new Error('无法连接到AI服务，请检查网络配置');
      } else if (error.code === 'ETIMEDOUT') {
        logger.error(`[AI服务] 请求超时`);
        throw new Error('AI服务响应超时，请稍后重试');
      } else {
        logger.error(`[AI服务] 未知错误类型: ${error.code || 'NO_CODE'}`);
        throw new Error(`AI服务未知错误: ${error.message}`);
      }

      // 根据错误类型返回不同的处理
      if (error.response) {
        const statusCode = error.response.status;
        if (statusCode === 429) {
          throw new Error('AI服务请求过于频繁，请稍后重试');
        } else if (statusCode === 401) {
          throw new Error('AI服务认证失败，请检查配置');
        } else if (statusCode === 400) {
          throw new Error('图片内容不适合分析，请更换其他图片');
        }
      }

      throw new Error('图片识别服务暂时不可用');
    }
  }

  /**
   * 文本向量化 - 使用doubao-embedding-large-text-250515模型
   * @param {string} text 待向量化的文本
   * @returns {Array<number>} 2048维向量
   */
  async generateTextVector(text) {
    try {
      logger.info(`[AI服务] 开始文本向量化，模型: ${this.embeddingModel}, 文本长度: ${text.length}`);

      // 检查缓存
      const cacheKey = `text_embedding:${this.md5(text)}`;
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        logger.info(`[AI服务] 使用文本向量化缓存结果，缓存Key: ${cacheKey}`);
        return cached;
      }

      const requestData = {
        model: this.embeddingModel,
        input: text,
        encoding_format: 'float'
      };

      logger.info(`[AI服务] 发送向量化请求，文本预览: ${text.substring(0, 100)}...`);
      const response = await this.client.post('/embeddings', requestData);

      if (!response.data || !response.data.data || response.data.data.length === 0) {
        throw new Error('文本向量化响应格式错误');
      }

      const vector = response.data.data[0].embedding;
      logger.info(`[AI服务] 向量化响应成功，向量维度: ${vector.length}`);

      // 验证向量维度（应该是2048维）
      if (vector.length !== 2048) {
        logger.warn(`[AI服务] 向量维度错误: ${vector.length}, 期望2048`);
      }

      // 缓存结果（7天）
      await cacheService.set(cacheKey, vector, 604800);

      logger.info(`[AI服务] 文本向量化完成，缓存Key: ${cacheKey}, 维度: ${vector.length}`);
      return vector;

    } catch (error) {
      logger.error(`[AI服务] 文本向量化失败，文本: ${text.substring(0, 50)}...`, error);

      // 详细错误信息记录
      if (error.response) {
        const statusCode = error.response.status;
        const errorData = error.response.data;
        logger.error(`[AI服务] 向量化HTTP错误状态码: ${statusCode}`);
        logger.error(`[AI服务] 向量化错误详情: ${JSON.stringify(errorData)}`);

        if (statusCode === 429) {
          logger.error(`[AI服务] 向量化请求频率超限，请稍后重试`);
          throw new Error('向量化服务请求过于频繁，请稍后重试');
        } else if (statusCode === 401) {
          logger.error(`[AI服务] 向量化API密钥认证失败`);
          throw new Error('向量化服务认证失败，请检查配置');
        }
      } else if (error.code === 'ECONNREFUSED') {
        logger.error(`[AI服务] 向量化网络连接被拒绝`);
        throw new Error('无法连接到向量化服务，请检查网络配置');
      } else if (error.code === 'ETIMEDOUT') {
        logger.error(`[AI服务] 向量化请求超时`);
        throw new Error('向量化服务响应超时，请稍后重试');
      } else {
        logger.error(`[AI服务] 向量化未知错误类型: ${error.code || 'NO_CODE'}`);
        throw new Error(`向量化服务未知错误: ${error.message}`);
      }

      if (error.response) {
        const statusCode = error.response.status;
        if (statusCode === 429) {
          throw new Error('向量化服务请求过于频繁，请稍后重试');
        } else if (statusCode === 401) {
          throw new Error('向量化服务认证失败，请检查配置');
        }
      }

      throw new Error('文本向量化服务暂时不可用');
    }
  }

  /**
   * 生成文案 - 使用doubao-pro-4k模型
   * @param {Object} imageDescription 图片描述
   * @param {Array} matchedPoems 匹配的诗词列表
   * @param {Object} userContext 用户上下文
   * @returns {Object} 文案生成结果
   */
  async generateCopywriting(imageDescription, matchedPoems, userContext = {}) {
    try {
      logger.info(`[AI服务] 开始文案生成，模型: ${this.textModel}, 匹配诗词数量: ${matchedPoems.length}`);

      // 检查缓存
      const cacheKey = `copywriting:${this.md5(JSON.stringify({
        imageDescription,
        poems: matchedPoems.map(p => ({ id: p.poem_id, title: p.title })),
        userContext
      }))}`;
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        logger.info(`[AI服务] 使用文案生成缓存结果，缓存Key: ${cacheKey}`);
        return cached;
      }

      const poemsText = matchedPoems.map((poem, index) =>
        `${index + 1}. 《${poem.title}》${poem.author}：${poem.content.substring(0, 50)}...`
      ).join('\n');

      const prompt = `请根据以下信息生成一段优美的文案：

图片描述：${imageDescription.content}
氛围特点：${imageDescription.mood}，${imageDescription.lighting}，${imageDescription.colors}
场景类型：${imageDescription.scene}
主要元素：${imageDescription.elements.join('、')}

匹配的诗词：
${poemsText}

请选择其中最贴合图片意境的一首诗词，创作一段文案，格式参考：
"与其说'现代生活感受'，不如借用[诗人]的这句'[诗词名句]'。[结合图片场景的延伸解读，体现文化内涵和生活气息]。"

创作要求：
- 选择最匹配图片意境的诗词
- 文案要自然流畅，不生硬
- 字数控制在80-120字
- 体现积极向上的生活态度
- 适当使用现代生活场景作为引子
- 严禁生成包含色情、暴力、政治敏感或低俗的内容
- 如果图片内容不适合公开展示，请委婉提示用户

请直接返回文案内容，不要包含其他解释。`;

      const requestData = {
        model: this.textModel,
        messages: [
          {
            role: 'system',
            content: `你是一位专业的文案创作者，擅长将现代生活场景与古典诗词相结合，创造出既有文化底蕴又贴近生活的优美文案。

创作要求：
1. 文案要自然融入引用的诗词，避免生硬
2. 要结合图片的具体场景和氛围
3. 语言要优美流畅，富有感染力
4. 字数控制在80-120字之间
5. 体现积极向上的生活态度
6. 适当使用现代生活场景作为引子
7. 严禁生成包含色情、暴力、政治敏感或低俗的内容
8. 如果图片内容不适合公开展示，请委婉提示用户`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 200
      };

      logger.info('开始文案生成');
      const response = await this.client.post('/chat/completions', requestData);

      if (!response.data || !response.data.choices || response.data.choices.length === 0) {
        throw new Error('文案生成响应格式错误');
      }

      const generatedCopy = response.data.choices[0].message.content.trim();

      // 内容安全检查
      const contentCheck = this.checkContentSafety(generatedCopy);
      if (!contentCheck.safe) {
        throw new Error('生成内容不符合安全要求');
      }

      // 选择使用的诗词（简化处理，实际可以通过NLP分析匹配度）
      const usedPoem = this.selectBestMatchingPoem(generatedCopy, matchedPoems);

      const result = {
        content: generatedCopy,
        used_poem: usedPoem,
        generation_time: new Date().toISOString()
      };

      // 缓存结果（24小时）
      await cacheService.set(cacheKey, result, 86400);

      logger.info('文案生成完成');
      return result;

    } catch (error) {
      logger.error('文案生成失败:', error);

      if (error.message.includes('不符合安全要求')) {
        throw new Error('图片内容似乎不太适合生成诗词文案，换一张风景照试试吧？');
      }

      if (error.response) {
        const statusCode = error.response.status;
        if (statusCode === 429) {
          throw new Error('文案生成服务请求过于频繁，请稍等片刻');
        } else if (statusCode === 401) {
          throw new Error('文案生成服务认证失败，请检查配置');
        }
      }

      throw new Error('文案生成服务暂时不可用');
    }
  }

  /**
   * 解析文本描述（当AI返回非JSON格式时使用）
   * @param {string} content AI返回的文本内容
   * @returns {Object} 结构化的描述结果
   */
  parseTextDescription(content) {
    // 简化的文本解析逻辑
    const result = {
      content: content,
      mood: '优美',
      lighting: '自然',
      colors: '和谐',
      scene: '风景',
      elements: ['自然', '景物'],
      time_of_day: '白天',
      weather: '晴朗'
    };

    // 根据关键词提取信息
    if (content.includes('夜晚') || content.includes('黄昏')) {
      result.time_of_day = content.includes('黄昏') ? '黄昏' : '夜晚';
      result.lighting = '昏暗';
    }

    if (content.includes('清晨') || content.includes('早晨')) {
      result.time_of_day = '清晨';
      result.lighting = '明亮';
    }

    if (content.includes('街道') || content.includes('城市')) {
      result.scene = '城市';
      result.elements.push('建筑', '街道');
    }

    if (content.includes('自然') || content.includes('山水')) {
      result.scene = '自然';
      result.elements.push('山水', '树木');
    }

    return result;
  }

  /**
   * 验证并补全分析结果
   * @param {Object} analysis 分析结果
   * @returns {Object} 验证后的分析结果
   */
  validateAndFillAnalysis(analysis) {
    const defaultValues = {
      content: '美丽的风景',
      mood: '宁静',
      lighting: '自然',
      colors: '和谐',
      scene: '风景',
      elements: ['自然景物'],
      time_of_day: '白天',
      weather: '晴朗'
    };

    return {
      ...defaultValues,
      ...analysis,
      elements: Array.isArray(analysis?.elements) ? analysis.elements : defaultValues.elements
    };
  }

  /**
   * 内容安全检查
   * @param {string} content 生成的内容
   * @returns {Object} 安全检查结果
   */
  checkContentSafety(content) {
    const forbiddenWords = [
      '色情', '暴力', '政治', '敏感', '低俗',
      '血腥', '恐怖', '赌博', '毒品', '极端'
    ];

    for (const word of forbiddenWords) {
      if (content.includes(word)) {
        return {
          safe: false,
          reason: `包含敏感词汇: ${word}`
        };
      }
    }

    return { safe: true };
  }

  /**
   * 选择最佳匹配的诗词
   * @param {string} copytext 生成的文案
   * @param {Array} poems 匹配的诗词列表
   * @returns {Object} 使用的诗词信息
   */
  selectBestMatchingPoem(copytext, poems) {
    if (!poems || poems.length === 0) {
      return null;
    }

    // 简化处理：检查文案中引用了哪首诗
    for (const poem of poems) {
      if (copytext.includes(poem.title) || copytext.includes(poem.author)) {
        return {
          poem_id: poem.poem_id,
          title: poem.title,
          author: poem.author,
          content: poem.content
        };
      }
    }

    // 如果没有明确引用，返回相似度最高的
    return {
      poem_id: poems[0].poem_id,
      title: poems[0].title,
      author: poems[0].author,
      content: poems[0].content
    };
  }

  /**
   * 生成MD5哈希
   * @param {string} text 待哈希的文本
   * @returns {string} MD5哈希值
   */
  md5(text) {
    return crypto.createHash('md5').update(text).digest('hex');
  }

  /**
   * 测试AI服务连接
   * @returns {Object} 测试结果
   */
  async testConnection() {
    try {
      const testPrompt = '测试连接';
      const response = await this.client.post('/chat/completions', {
        model: this.textModel,
        messages: [{ role: 'user', content: testPrompt }],
        max_tokens: 10
      });

      return {
        success: true,
        message: 'AI服务连接正常'
      };
    } catch (error) {
      logger.error('AI服务连接测试失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new AIService();