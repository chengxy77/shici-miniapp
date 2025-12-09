const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
// 先设置工作目录为.env文件所在目录
process.chdir(__dirname);

// 然后加载环境变量
require('dotenv').config();

// 导入路由
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const poemRoutes = require('./routes/poems');
const learningRoutes = require('./routes/learning');
const gameRoutes = require('./routes/games');
const parentRoutes = require('./routes/parents');
const imageCopyRoutes = require('./routes/imageCopy');

// 导入中间件
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3000;

// 安全中间件
app.use(helmet());

// CORS配置（符合安全规范）
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(',')
      : [
          'https://servicewechat.com', // 微信小程序域名
          'http://localhost:3000',      // 开发环境
          'http://127.0.0.1:3000'
        ];

    // 开发环境允许所有origin
    if (process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }

    // 微信小程序请求没有origin
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('不被CORS策略允许'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Client-Version', 'X-Device-Id', 'X-Timestamp']
};

app.use(cors(corsOptions));

// 请求限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 限制每个IP 15分钟内最多100个请求
  message: {
    error: '请求过于频繁，请稍后再试'
  }
});
// 暂时禁用全局限流，避免阻塞问题
// app.use('/api/', limiter);

// 解析请求体
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 请求日志
app.use((req, res, next) => {
  const startTime = Date.now();
  logger.info(`${req.method} ${req.path} - ${req.ip} - 开始处理`);

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logger.info(`${req.method} ${req.path} - ${req.ip} - 处理完成，耗时: ${duration}ms`);
  });

  res.on('close', () => {
    const duration = Date.now() - startTime;
    logger.info(`${req.method} ${req.path} - ${req.ip} - 连接关闭，耗时: ${duration}ms`);
  });

  next();
});

// 简单测试路由
app.get('/api/test', (req, res) => {
  res.json({ status: 'ok', message: 'test route works', timestamp: new Date().toISOString() });
});

// API路由
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/poems', poemRoutes);
app.use('/api/learning', learningRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/parents', parentRoutes);
app.use('/api/image-copy', imageCopyRoutes);

// 根路径
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '诗词学堂小程序API服务',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/health',
      api: '/api',
      documentation: 'API文档请查看项目文档'
    }
  });
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: '诗词学堂小程序API'
  });
});

// 404处理
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: '接口不存在'
  });
});

// 错误处理中间件
app.use(errorHandler);

// 启动服务器
app.listen(PORT, () => {
  logger.info(`诗词学堂小程序API服务器运行在端口 ${PORT}`);
  logger.info(`环境: ${process.env.NODE_ENV || 'development'}`);

  // 打印AI相关配置参数
  logger.info('=== AI服务配置参数 ===');
  logger.info(`豆包API密钥: ${process.env.DOUBAO_API_KEY ? '已配置' : '未配置'}`);
  logger.info(`豆包基础URL: ${process.env.DOUBAO_BASE_URL}`);
  logger.info(`豆包嵌入URL: ${process.env.DOUBAO_EMBEDDING_URL}`);
  logger.info(`豆包模型: ${process.env.DOUBAO_MODEL}`);
  logger.info(`豆包嵌入模型: ${process.env.DOUBAO_EMBEDDING_MODEL}`);
  logger.info(`向量嵌入维度: ${process.env.EMBEDDING_DIMENSION}`);
  logger.info(`向量搜索限制: ${process.env.VECTOR_SEARCH_LIMIT}`);
  logger.info(`向量搜索阈值: ${process.env.VECTOR_SEARCH_THRESHOLD}`);

  // 打印Qdrant配置
  logger.info('=== Qdrant向量数据库配置 ===');
  logger.info(`Qdrant URL: ${process.env.QDRANT_URL}`);
  logger.info(`Qdrant API密钥: ${process.env.QDRANT_API_KEY ? '已配置' : '未配置'}`);
  logger.info('========================');
});

// 优雅关闭
process.on('SIGTERM', () => {
  logger.info('收到 SIGTERM 信号，正在优雅关闭服务器...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('收到 SIGINT 信号，正在优雅关闭服务器...');
  process.exit(0);
});

module.exports = app;