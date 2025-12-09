const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // 记录错误日志
  logger.error(err.stack);

  // MySQL错误处理
  if (err.code === 'ER_DUP_ENTRY') {
    const message = '数据已存在，请勿重复操作';
    error = { message, statusCode: 400 };
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    const message = '引用的数据不存在';
    error = { message, statusCode: 400 };
  }

  // JWT错误处理
  if (err.name === 'JsonWebTokenError') {
    const message = '无效的认证token';
    error = { message, statusCode: 401 };
  }

  if (err.name === 'TokenExpiredError') {
    const message = '认证token已过期';
    error = { message, statusCode: 401 };
  }

  // 验证错误处理
  if (err.name === 'ValidationError') {
    const message = '数据验证失败';
    error = { message, statusCode: 400 };
  }

  // 默认服务器错误
  const statusCode = error.statusCode || 500;
  const message = error.message || '服务器内部错误';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;