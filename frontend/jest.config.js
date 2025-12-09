/**
 * 微信小程序前端Jest测试配置
 * 诗词学堂小程序测试配置
 */

module.exports = {
  // 测试环境（模拟jsdom环境）
  testEnvironment: 'jsdom',

  // 测试文件匹配模式
  testMatch: [
    '**/tests/**/*.test.js',
    '**/tests/**/*.spec.js'
  ],

  // 忽略测试文件
  testPathIgnorePatterns: [
    '/node_modules/',
    '/coverage/'
  ],

  // 测试覆盖率配置
  collectCoverage: true,
  collectCoverageFrom: [
    'pages/**/*.js',
    'utils/**/*.js',
    'components/**/*.js',
    '!**/node_modules/**',
    '!**/coverage/**',
    '!**/tests/**'
  ],

  // 覆盖率报告目录
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],

  // 覆盖率阈值
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 60,
      lines: 60,
      statements: 60
    }
  },

  // 测试超时时间
  testTimeout: 20000,

  // 测试前设置
  setupFiles: ['<rootDir>/tests/mock/wx-mock.js'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],

  // 模块名映射
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^@utils/(.*)$': '<rootDir>/utils/$1',
    '^@pages/(.*)$': '<rootDir>/pages/$1',
    '^@components/(.*)$': '<rootDir>/components/$1'
  },

  // 详细输出
  verbose: true,

  // 清除模拟
  clearMocks: true,
  restoreMocks: true,

  // 强制退出
  forceExit: true,

  // 报告器
  reporters: [
    'default',
    [
      'jest-html-reporters',
      {
        publicPath: './coverage/html-report',
        filename: 'miniprogram-test-report.html',
        expand: true
      }
    ]
  ],

  // 模块文件扩展名
  moduleFileExtensions: ['js', 'json'],

  // 转换忽略模式
  transformIgnorePatterns: [
    '/node_modules/(?!(wx-server-sdk)/)'
  ]
};