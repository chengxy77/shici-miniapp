// 简化版启动脚本
const app = require('./app');

const PORT = process.env.PORT || 3000;

// 简化路由处理，避免中间件复杂问题
const http = require('http');

const server = http.createServer(app);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`诗词学堂小程序API服务器运行在端口 ${PORT}`);
  console.log(`环境: ${process.env.NODE_ENV || 'development'}`);
  console.log('服务器启动成功！');
});

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('收到 SIGTERM 信号，正在优雅关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
  });
});

process.on('SIGINT', () => {
  console.log('收到 SIGINT 信号，正在优雅关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
  });
});

// 测试健康检查
process.on('uncaughtException', (error) => {
  console.error('未捕获异常:', error);
});

module.exports = app;