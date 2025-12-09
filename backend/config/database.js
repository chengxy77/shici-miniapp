const mysql = require('mysql2/promise');
const redis = require('redis');
const logger = require('../utils/logger');

// MySQL连接池配置
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'poetry',
  waitForConnections: true,
  connectionLimit: 5,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: '+08:00',
  connectTimeout: 60000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Redis客户端配置（使用新版Redis客户端）
let redisClient = null;

const connectRedis = async () => {
  try {
    redisClient = redis.createClient({
      url: `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}`,
      password: process.env.REDIS_PASSWORD || undefined,
      database: 0
    });

    redisClient.on('connect', () => {
      logger.info('Redis连接成功');
    });

    redisClient.on('error', (err) => {
      logger.error('Redis连接错误:', err);
    });

    redisClient.on('ready', () => {
      logger.info('Redis准备就绪');
    });

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    logger.error('Redis连接失败:', error);
    return null;
  }
};

// 数据库连接测试
const connectDB = async () => {
  try {
    const connection = await pool.getConnection();
    logger.info('MySQL数据库连接成功');
    connection.release();

    // 连接Redis
    await connectRedis();
  } catch (error) {
    logger.error('数据库连接失败:', error);
    process.exit(1);
  }
};

// 执行查询的封装函数
const query = async (sql, params = []) => {
  try {
    const [rows] = await pool.execute(sql, params);
    return rows;
  } catch (error) {
    logger.error('数据库查询错误:', error);
    throw error;
  }
};

// 执行事务的封装函数
const transaction = async (callback) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// Redis操作封装（符合规范）
const redisOps = {
  set: async (key, value, expireSeconds = null) => {
    if (!redisClient) return false;
    try {
      const serializedValue = JSON.stringify(value);
      if (expireSeconds) {
        await redisClient.setEx(key, expireSeconds, serializedValue);
      } else {
        await redisClient.set(key, serializedValue);
      }
      return true;
    } catch (error) {
      logger.error('Redis SET错误:', error);
      return false;
    }
  },

  get: async (key) => {
    if (!redisClient) return null;
    try {
      const value = await redisClient.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      logger.error('Redis GET错误:', error);
      return null;
    }
  },

  del: async (key) => {
    if (!redisClient) return false;
    try {
      await redisClient.del(key);
      return true;
    } catch (error) {
      logger.error('Redis DEL错误:', error);
      return false;
    }
  },

  exists: async (key) => {
    if (!redisClient) return false;
    try {
      const result = await redisClient.exists(key);
      return result;
    } catch (error) {
      logger.error('Redis EXISTS错误:', error);
      return false;
    }
  },

  // 新增：设置带过期时间的键值对（推荐使用）
  setex: async (key, seconds, value) => {
    if (!redisClient) return false;
    try {
      await redisClient.setEx(key, seconds, JSON.stringify(value));
      return true;
    } catch (error) {
      logger.error('Redis SETEX错误:', error);
      return false;
    }
  },

  // 新增：批量设置
  mset: async (keyValuePairs) => {
    if (!redisClient) return false;
    try {
      const serializedPairs = [];
      for (let i = 0; i < keyValuePairs.length; i += 2) {
        serializedPairs.push(keyValuePairs[i]);
        serializedPairs.push(JSON.stringify(keyValuePairs[i + 1]));
      }
      await redisClient.mSet(serializedPairs);
      return true;
    } catch (error) {
      logger.error('Redis MSET错误:', error);
      return false;
    }
  }
};

module.exports = {
  pool,
  query,
  transaction,
  connectDB,
  redisClient,
  redisOps
};