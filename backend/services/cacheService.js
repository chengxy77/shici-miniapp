const logger = require('../utils/logger');
const crypto = require('crypto');

class CacheService {
  constructor() {
    // 检查是否有Redis配置
    this.useRedis = process.env.REDIS_HOST && process.env.REDIS_PORT;

    if (this.useRedis) {
      this.redis = this.createRedisClient();
    } else {
      this.memoryCache = new Map();
      this.maxMemoryCacheSize = 1000; // 内存缓存最大条目数
      logger.info('缓存服务使用内存缓存');
    }

    // 缓存键前缀
    this.keyPrefix = process.env.CACHE_PREFIX || 'shici_miniapp:';
  }

  /**
   * 创建Redis客户端
   * @returns {Object} Redis客户端
   */
  createRedisClient() {
    try {
      const Redis = require('redis');

      const client = Redis.createClient({
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
        db: process.env.REDIS_DB || 0,
        retry_strategy: (options) => {
          if (options.error && options.error.code === 'ECONNREFUSED') {
            logger.error('Redis服务器连接被拒绝');
            return new Error('Redis服务器连接被拒绝');
          }
          if (options.total_retry_time > 1000 * 60 * 60) {
            logger.error('Redis重试时间超过1小时，停止重试');
            return new Error('重试时间超时');
          }
          if (options.attempt > 10) {
            logger.error('Redis重试次数超过10次，停止重试');
            return undefined;
          }
          // 重试间隔：min(尝试次数 * 100, 3000)毫秒
          return Math.min(options.attempt * 100, 3000);
        }
      });

      client.on('connect', () => {
        logger.info('Redis客户端连接成功');
      });

      client.on('error', (error) => {
        logger.error('Redis客户端错误:', error);
      });

      client.on('close', () => {
        logger.info('Redis客户端连接关闭');
      });

      client.connect().catch(error => {
        logger.error('Redis连接失败:', error);
      });

      logger.info('缓存服务使用Redis');
      return client;

    } catch (error) {
      logger.error('Redis初始化失败，使用内存缓存:', error);
      this.useRedis = false;
      this.memoryCache = new Map();
      this.maxMemoryCacheSize = 1000;
      return null;
    }
  }

  /**
   * 生成缓存键
   * @param {string} key 原始键
   * @returns {string} 带前缀的键
   */
  generateKey(key) {
    return `${this.keyPrefix}${key}`;
  }

  /**
   * 设置缓存
   * @param {string} key 缓存键
   * @param {*} value 缓存值
   * @param {number} ttl 过期时间（秒），默认1小时
   * @returns {Promise<boolean>} 是否成功
   */
  async set(key, value, ttl = 3600) {
    try {
      const cacheKey = this.generateKey(key);
      const serializedValue = JSON.stringify({
        data: value,
        timestamp: Date.now()
      });

      if (this.useRedis && this.redis) {
        await this.redis.setEx(cacheKey, ttl, serializedValue);
      } else {
        // 内存缓存
        this.setMemoryCache(cacheKey, serializedValue, ttl);
      }

      logger.debug(`缓存设置成功: ${cacheKey}, TTL: ${ttl}秒`);
      return true;

    } catch (error) {
      logger.error(`缓存设置失败: ${key}`, error);
      return false;
    }
  }

  /**
   * 获取缓存
   * @param {string} key 缓存键
   * @returns {Promise<*>} 缓存值或null
   */
  async get(key) {
    try {
      const cacheKey = this.generateKey(key);
      let serializedValue;

      if (this.useRedis && this.redis) {
        serializedValue = await this.redis.get(cacheKey);
      } else {
        serializedValue = this.getMemoryCache(cacheKey);
      }

      if (!serializedValue) {
        logger.debug(`缓存未命中: ${cacheKey}`);
        return null;
      }

      const parsed = JSON.parse(serializedValue);
      logger.debug(`缓存命中: ${cacheKey}`);
      return parsed.data;

    } catch (error) {
      logger.error(`缓存获取失败: ${key}`, error);
      return null;
    }
  }

  /**
   * 删除缓存
   * @param {string} key 缓存键
   * @returns {Promise<boolean>} 是否成功
   */
  async delete(key) {
    try {
      const cacheKey = this.generateKey(key);

      if (this.useRedis && this.redis) {
        await this.redis.del(cacheKey);
      } else {
        this.memoryCache.delete(cacheKey);
      }

      logger.debug(`缓存删除成功: ${cacheKey}`);
      return true;

    } catch (error) {
      logger.error(`缓存删除失败: ${key}`, error);
      return false;
    }
  }

  /**
   * 批量设置缓存
   * @param {Array<Object>} keyValuePairs 键值对数组
   * @param {number} ttl 过期时间（秒）
   * @returns {Promise<boolean>} 是否成功
   */
  async mset(keyValuePairs, ttl = 3600) {
    try {
      if (!Array.isArray(keyValuePairs) || keyValuePairs.length === 0) {
        return false;
      }

      if (this.useRedis && this.redis) {
        const pipeline = this.redis.multi();

        for (const [key, value] of keyValuePairs) {
          const cacheKey = this.generateKey(key);
          const serializedValue = JSON.stringify({
            data: value,
            timestamp: Date.now()
          });
          pipeline.setEx(cacheKey, ttl, serializedValue);
        }

        await pipeline.exec();
      } else {
        for (const [key, value] of keyValuePairs) {
          const cacheKey = this.generateKey(key);
          const serializedValue = JSON.stringify({
            data: value,
            timestamp: Date.now()
          });
          this.setMemoryCache(cacheKey, serializedValue, ttl);
        }
      }

      logger.debug(`批量缓存设置成功: ${keyValuePairs.length}个键值对`);
      return true;

    } catch (error) {
      logger.error('批量缓存设置失败:', error);
      return false;
    }
  }

  /**
   * 批量获取缓存
   * @param {Array<string>} keys 缓存键数组
   * @returns {Promise<Array>} 缓存值数组
   */
  async mget(keys) {
    try {
      if (!Array.isArray(keys) || keys.length === 0) {
        return [];
      }

      const cacheKeys = keys.map(key => this.generateKey(key));
      let values;

      if (this.useRedis && this.redis) {
        values = await this.redis.mGet(cacheKeys);
      } else {
        values = cacheKeys.map(key => this.getMemoryCache(key));
      }

      return values.map((serializedValue, index) => {
        if (serializedValue) {
          try {
            const parsed = JSON.parse(serializedValue);
            return parsed.data;
          } catch (parseError) {
            logger.error(`缓存解析失败: ${keys[index]}`, parseError);
            return null;
          }
        }
        return null;
      });

    } catch (error) {
      logger.error('批量缓存获取失败:', error);
      return new Array(keys.length).fill(null);
    }
  }

  /**
   * 检查缓存是否存在
   * @param {string} key 缓存键
   * @returns {Promise<boolean>} 是否存在
   */
  async exists(key) {
    try {
      const cacheKey = this.generateKey(key);

      if (this.useRedis && this.redis) {
        const result = await this.redis.exists(cacheKey);
        return result > 0;
      } else {
        return this.memoryCache.has(cacheKey) && !this.isMemoryCacheExpired(cacheKey);
      }

    } catch (error) {
      logger.error(`缓存检查失败: ${key}`, error);
      return false;
    }
  }

  /**
   * 设置缓存过期时间
   * @param {string} key 缓存键
   * @param {number} ttl 过期时间（秒）
   * @returns {Promise<boolean>} 是否成功
   */
  async expire(key, ttl) {
    try {
      const cacheKey = this.generateKey(key);

      if (this.useRedis && this.redis) {
        const result = await this.redis.expire(cacheKey, ttl);
        return result > 0;
      } else {
        // 内存缓存不支持动态设置TTL
        logger.warn('内存缓存不支持动态设置过期时间');
        return false;
      }

    } catch (error) {
      logger.error(`缓存过期时间设置失败: ${key}`, error);
      return false;
    }
  }

  /**
   * 获取缓存剩余时间
   * @param {string} key 缓存键
   * @returns {Promise<number>} 剩余时间（秒），-1表示永不过期，-2表示不存在
   */
  async ttl(key) {
    try {
      const cacheKey = this.generateKey(key);

      if (this.useRedis && this.redis) {
        return await this.redis.ttl(cacheKey);
      } else {
        const cacheItem = this.memoryCache.get(cacheKey);
        if (!cacheItem) {
          return -2;
        }
        if (cacheItem.expiry === 0) {
          return -1;
        }
        return Math.max(0, Math.floor((cacheItem.expiry - Date.now()) / 1000));
      }

    } catch (error) {
      logger.error(`缓存TTL获取失败: ${key}`, error);
      return -2;
    }
  }

  /**
   * 清空所有缓存（带前缀的）
   * @returns {Promise<boolean>} 是否成功
   */
  async flush() {
    try {
      if (this.useRedis && this.redis) {
        // 获取所有带前缀的键
        const pattern = `${this.keyPrefix}*`;
        const keys = await this.redis.keys(pattern);

        if (keys.length > 0) {
          await this.redis.del(keys);
          logger.info(`清空Redis缓存: ${keys.length}个键`);
        }
      } else {
        this.memoryCache.clear();
        logger.info('清空内存缓存');
      }

      return true;

    } catch (error) {
      logger.error('缓存清空失败:', error);
      return false;
    }
  }

  /**
   * 内存缓存设置
   * @param {string} key 键
   * @param {*} value 值
   * @param {number} ttl 过期时间（秒）
   */
  setMemoryCache(key, value, ttl) {
    // 检查缓存大小，如果超过限制则清理最旧的条目
    if (this.memoryCache.size >= this.maxMemoryCacheSize) {
      this.cleanupMemoryCache();
    }

    const expiry = ttl > 0 ? Date.now() + ttl * 1000 : 0;
    this.memoryCache.set(key, { value, expiry });
  }

  /**
   * 内存缓存获取
   * @param {string} key 键
   * @returns {*} 值或undefined
   */
  getMemoryCache(key) {
    const cacheItem = this.memoryCache.get(key);

    if (!cacheItem) {
      return undefined;
    }

    if (cacheItem.expiry > 0 && Date.now() > cacheItem.expiry) {
      this.memoryCache.delete(key);
      return undefined;
    }

    return cacheItem.value;
  }

  /**
   * 检查内存缓存是否过期
   * @param {string} key 键
   * @returns {boolean} 是否过期
   */
  isMemoryCacheExpired(key) {
    const cacheItem = this.memoryCache.get(key);

    if (!cacheItem) {
      return true;
    }

    if (cacheItem.expiry > 0 && Date.now() > cacheItem.expiry) {
      this.memoryCache.delete(key);
      return true;
    }

    return false;
  }

  /**
   * 清理内存缓存（移除最旧的条目）
   */
  cleanupMemoryCache() {
    const entries = Array.from(this.memoryCache.entries());

    // 按过期时间排序，先移除已过期的
    const sorted = entries.sort(([_, item1], [__, item2]) => {
      if (item1.expiry === 0) return 1;
      if (item2.expiry === 0) return -1;
      return item1.expiry - item2.expiry;
    });

    // 移除前25%的条目
    const removeCount = Math.max(1, Math.floor(sorted.length * 0.25));
    for (let i = 0; i < removeCount; i++) {
      this.memoryCache.delete(sorted[i][0]);
    }

    logger.debug(`内存缓存清理完成，移除${removeCount}个条目`);
  }

  /**
   * 获取缓存统计信息
   * @returns {Object} 统计信息
   */
  async getStats() {
    try {
      if (this.useRedis && this.redis) {
        const info = await this.redis.info('memory');
        const keyspace = await this.redis.info('keyspace');

        return {
          type: 'redis',
          memory: this.parseRedisInfo(info),
          keyspace: this.parseRedisInfo(keyspace),
          prefix: this.keyPrefix
        };
      } else {
        let expiredCount = 0;
        let now = Date.now();

        for (const [_, item] of this.memoryCache.entries()) {
          if (item.expiry > 0 && now > item.expiry) {
            expiredCount++;
          }
        }

        return {
          type: 'memory',
          total_entries: this.memoryCache.size,
          expired_entries: expiredCount,
          max_size: this.maxMemoryCacheSize,
          usage_rate: (this.memoryCache.size / this.maxMemoryCacheSize * 100).toFixed(2) + '%'
        };
      }

    } catch (error) {
      logger.error('获取缓存统计信息失败:', error);
      return { error: error.message };
    }
  }

  /**
   * 解析Redis INFO信息
   * @param {string} info INFO输出
   * @returns {Object} 解析后的信息
   */
  parseRedisInfo(info) {
    const lines = info.split('\r\n');
    const result = {};

    for (const line of lines) {
      if (line && !line.startsWith('#')) {
        const [key, value] = line.split(':');
        if (key && value) {
          result[key.trim()] = value.trim();
        }
      }
    }

    return result;
  }

  /**
   * 测试缓存连接
   * @returns {Promise<Object>} 测试结果
   */
  async testConnection() {
    try {
      const testKey = 'test_connection';
      const testValue = { timestamp: Date.now() };

      // 测试设置
      const setResult = await this.set(testKey, testValue, 10);
      if (!setResult) {
        throw new Error('缓存设置失败');
      }

      // 测试获取
      const getValue = await this.get(testKey);
      if (!getValue || getValue.timestamp !== testValue.timestamp) {
        throw new Error('缓存获取失败');
      }

      // 测试删除
      await this.delete(testKey);

      return {
        success: true,
        type: this.useRedis ? 'redis' : 'memory',
        message: '缓存服务连接正常'
      };

    } catch (error) {
      logger.error('缓存服务测试失败:', error);
      return {
        success: false,
        type: this.useRedis ? 'redis' : 'memory',
        error: error.message
      };
    }
  }

  /**
   * 生成MD5哈希
   * @param {string} text 待哈希的文本
   * @returns {string} MD5哈希值
   */
  md5(text) {
    return crypto.createHash('md5').update(text).digest('hex');
  }
}

module.exports = new CacheService();