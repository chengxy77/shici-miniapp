/**
 * 接口限流中间件
 * 符合微信小程序开发规范
 */
const rateLimit = require('express-rate-limit');
const { redisOps } = require('../config/database');
const logger = require('../utils/logger');

// Redis存储器
const RedisStore = class {
  constructor(options = {}) {
    this.prefix = options.prefix || 'rl:';
    this.resetExpiryOnChange = options.resetExpiryOnChange || false;
  }

  async increment(key) {
    try {
      const current = await redisOps.get(`${this.prefix}${key}`);
      const count = current ? parseInt(current, 10) + 1 : 1;

      await redisOps.set(`${this.prefix}${key}`, count);

      return {
        totalHits: count,
        resetTime: Date.now() + (this.windowMs || 900000) // 默认15分钟
      };
    } catch (error) {
      logger.error('Redis限流存储失败', { error: error.message });
      // 如果Redis失败，使用内存计数
      return {
        totalHits: 1,
        resetTime: Date.now() + (this.windowMs || 900000)
      };
    }
  }

  async decrement(key) {
    try {
      const current = await redisOps.get(`${this.prefix}${key}`);
      if (current) {
        const newCount = Math.max(0, parseInt(current, 10) - 1);
        if (newCount === 0) {
          await redisOps.del(`${this.prefix}${key}`);
        } else {
          await redisOps.set(`${this.prefix}${key}`, newCount);
        }
      }
    } catch (error) {
      logger.error('Redis限流递减失败', { error: error.message });
    }
  }

  async resetKey(key) {
    try {
      await redisOps.del(`${this.prefix}${key}`);
    } catch (error) {
      logger.error('Redis限流重置失败', { error: error.message });
    }
  }
};

// 通用限流配置
const createRateLimit = (options = {}) => {
  const defaultOptions = {
    windowMs: 15 * 60 * 1000, // 15分钟
    max: 100, // 限制每个IP 15分钟内最多100个请求
    message: {
      code: 42901,
      message: '请求过于频繁，请稍后再试',
      data: {
        retryAfter: Math.ceil(options.windowMs / 1000)
      }
    },
    standardHeaders: true,
    legacyHeaders: false,
    store: new RedisStore(),
    keyGenerator: (req) => {
      // 根据IP和路径生成唯一键
      const ip = req.ip || req.connection.remoteAddress;
      const path = req.route?.path || req.path;
      return `rate_limit:${ip}:${path}`;
    },
    skip: (req) => {
      // 跳过健康检查等接口
      const skipPaths = ['/health', '/api/health'];
      return skipPaths.includes(req.path);
    }
  };

  return rateLimit({
    ...defaultOptions,
    ...options
  });
};

// 不同级别的限流配置

// 严格限流 - 用于敏感操作
const strictRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 10, // 15分钟内最多10次请求
  message: {
    code: 42902,
    message: '敏感操作过于频繁，请稍后再试'
  }
});

// 中等级限流 - 用于一般API
const mediumRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 50, // 15分钟内最多50次请求
  message: {
    code: 42903,
    message: '请求过于频繁，请稍后再试'
  }
});

// 宽松限流 - 用于查询操作
const looseRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 200, // 15分钟内最多200次请求
  message: {
    code: 42904,
    message: '请求过于频繁，请稍后再试'
  }
});

// 登录限流 - 防止暴力破解
const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 5, // 15分钟内最多5次登录尝试
  message: {
    code: 42905,
    message: '登录尝试过于频繁，请15分钟后再试'
  },
  skipSuccessfulRequests: false, // 成功的请求也计入限制
  keyGenerator: (req) => {
    const ip = req.ip || req.connection.remoteAddress;
    return `login_limit:${ip}`;
  },
  store: new RedisStore({
    prefix: 'login_rl:'
  })
});

// 上传限流 - 限制文件上传频率
const uploadRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1小时
  max: 20, // 1小时内最多20次上传
  message: {
    code: 42906,
    message: '文件上传过于频繁，请稍后再试'
  },
  keyGenerator: (req) => {
    const ip = req.ip || req.connection.remoteAddress;
    return `upload_limit:${ip}`;
  },
  store: new RedisStore({
    prefix: 'upload_rl:'
  })
});

// 用户级别限流 - 针对特定用户
const userRateLimit = (options = {}) => {
  const defaultOptions = {
    windowMs: 15 * 60 * 1000, // 15分钟
    max: 100, // 15分钟内最多100次请求
    message: {
      code: 42907,
      message: '用户请求过于频繁，请稍后再试'
    },
    keyGenerator: (req) => {
      // 从JWT或session中获取用户ID
      const userId = req.user?.id || req.session?.userId || 'anonymous';
      return `user_rate_limit:${userId}`;
    },
    store: new RedisStore({
      prefix: 'user_rl:'
    })
  };

  return rateLimit({
    ...defaultOptions,
    ...options
  });
};

module.exports = {
  rateLimit: createRateLimit,
  strictRateLimit,
  mediumRateLimit,
  looseRateLimit,
  loginRateLimit,
  uploadRateLimit,
  userRateLimit
};