/**
 * Jest测试环境设置
 * 诗词学堂后端测试初始化
 */

// 加载环境变量
require('dotenv').config();

// 设置测试环境变量
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_at_least_32_characters';
process.env.DB_HOST = process.env.DB_HOST || 'localhost';
process.env.DB_PORT = process.env.DB_PORT || '3306';
process.env.DB_NAME = process.env.DB_NAME || 'poetry';
process.env.DB_USER = process.env.DB_USER || 'root';
process.env.DB_PASSWORD = process.env.DB_PASSWORD || '123456';
process.env.REDIS_HOST = process.env.REDIS_HOST || 'localhost';
process.env.REDIS_PORT = process.env.REDIS_PORT || '6379';

console.log('🔧 测试环境数据库配置:', {
  DB_HOST: process.env.DB_HOST,
  DB_PORT: process.env.DB_PORT,
  DB_NAME: process.env.DB_NAME,
  DB_USER: process.env.DB_USER,
  DB_PASSWORD: process.env.DB_PASSWORD ? '***' : 'EMPTY'
});

// 全局测试超时
jest.setTimeout(30000);

// 控制台输出控制
const originalConsoleLog = console.log;
const originalConsoleError = console.error;

// 在测试过程中减少日志输出
if (process.env.NODE_ENV === 'test') {
  console.log = (...args) => {
    if (process.env.SHOW_TEST_LOGS === 'true') {
      originalConsoleLog(...args);
    }
  };

  console.error = (...args) => {
    if (process.env.SHOW_TEST_ERRORS === 'true') {
      originalConsoleError(...args);
    }
  };
}

// 测试完成后恢复console
afterAll(() => {
  console.log = originalConsoleLog;
  console.error = originalConsoleError;
});

// 全局错误处理
process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的Promise拒绝:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('未捕获的异常:', error);
});

// 导出测试工具
global.testUtils = {
  // 生成随机字符串
  randomString: (length = 10) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  // 生成测试用户数据
  generateTestUser: () => ({
    code: `test_code_${Date.now()}_${testUtils.randomString(8)}`,
    userInfo: {
      nickName: `测试用户_${Date.now()}`,
      avatarUrl: `https://test.com/avatar_${Date.now()}.jpg`,
      gender: 1,
      language: 'zh_CN',
      city: '测试城市',
      province: '测试省份',
      country: '中国'
    }
  }),

  // 生成测试诗词数据
  generateTestPoem: () => ({
    title: `测试诗词_${Date.now()}`,
    author_name: '测试诗人',
    dynasty_name: '唐',
    content: `测试诗词内容_${testUtils.randomString(20)}`,
    translation: '测试诗词的白话译文',
    appreciation: '测试诗词的赏析内容',
    difficulty_level: Math.floor(Math.random() * 3) + 1
  }),

  // 等待指定时间
  sleep: (ms) => new Promise(resolve => setTimeout(resolve, ms)),

  // 格式化日期
  formatDate: (date = new Date()) => {
    return date.toISOString().slice(0, 19).replace('T', ' ');
  }
};