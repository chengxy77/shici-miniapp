/**
 * 微信小程序测试环境设置
 * 诗词学堂小程序测试初始化
 */

// 设置测试环境变量
process.env.NODE_ENV = 'test';

// 模拟微信小程序全局环境
global.wx = {
  // 网络请求
  request: jest.fn((options) => {
    return Promise.resolve({
      statusCode: 200,
      data: { success: true, data: [] },
      header: {},
      errMsg: 'request:ok'
    });
  }),

  // 登录
  login: jest.fn(() => {
    return Promise.resolve({
      code: `test_wx_code_${Date.now()}`,
      errMsg: 'login:ok'
    });
  }),

  // 获取用户信息
  getUserProfile: jest.fn(() => {
    return Promise.resolve({
      userInfo: {
        nickName: '测试用户',
        avatarUrl: 'https://test.com/avatar.jpg',
        gender: 1,
        language: 'zh_CN',
        city: '测试城市',
        province: '测试省份',
        country: '中国'
      },
      errMsg: 'getUserProfile:ok'
    });
  }),

  // 页面跳转
  navigateTo: jest.fn(() => {
    return Promise.resolve({ errMsg: 'navigateTo:ok' });
  }),

  navigateBack: jest.fn(() => {
    return Promise.resolve({ errMsg: 'navigateBack:ok' });
  }),

  switchTab: jest.fn(() => {
    return Promise.resolve({ errMsg: 'switchTab:ok' });
  }),

  redirectTo: jest.fn(() => {
    return Promise.resolve({ errMsg: 'redirectTo:ok' });
  }),

  // 提示框
  showToast: jest.fn(() => {
    return Promise.resolve({ errMsg: 'showToast:ok' });
  }),

  hideToast: jest.fn(() => {
    return Promise.resolve({ errMsg: 'hideToast:ok' });
  }),

  showLoading: jest.fn(() => {
    return Promise.resolve({ errMsg: 'showLoading:ok' });
  }),

  hideLoading: jest.fn(() => {
    return Promise.resolve({ errMsg: 'hideLoading:ok' });
  }),

  showModal: jest.fn(() => {
    return Promise.resolve({
      errMsg: 'showModal:ok',
      confirm: true,
      cancel: false
    });
  }),

  // 本地存储
  setStorageSync: jest.fn((key, data) => {
    // 在内存中模拟存储
    if (!global.__mockStorage__) {
      global.__mockStorage__ = {};
    }
    global.__mockStorage__[key] = JSON.stringify(data);
  }),

  getStorageSync: jest.fn((key) => {
    if (!global.__mockStorage__) {
      global.__mockStorage__ = {};
    }
    const data = global.__mockStorage__[key];
    return data ? JSON.parse(data) : '';
  }),

  removeStorageSync: jest.fn((key) => {
    if (!global.__mockStorage__) {
      global.__mockStorage__ = {};
    }
    delete global.__mockStorage__[key];
  }),

  // 系统信息
  getSystemInfo: jest.fn(() => {
    return Promise.resolve({
      errMsg: 'getSystemInfo:ok',
      platform: 'devtools',
      version: '8.0.5',
      SDKVersion: '2.19.4',
      system: 'Windows 10',
      model: 'PC',
      pixelRatio: 2,
      windowWidth: 375,
      windowHeight: 667,
      language: 'zh_CN',
      fontSizeSetting: 16
    });
  }),

  getSystemInfoSync: jest.fn(() => ({
    errMsg: 'getSystemInfoSync:ok',
    platform: 'devtools',
    version: '8.0.5',
    SDKVersion: '2.19.4',
    system: 'Windows 10',
    model: 'PC',
    pixelRatio: 2,
    windowWidth: 375,
    windowHeight: 667,
    language: 'zh_CN',
    fontSizeSetting: 16
  })),

  // 网络状态
  getNetworkType: jest.fn(() => {
    return Promise.resolve({
      errMsg: 'getNetworkType:ok',
      networkType: 'wifi'
    });
  }),

  // 设备信息
  getDeviceInfo: jest.fn(() => {
    return Promise.resolve({
      errMsg: 'getDeviceInfo:ok',
      brand: 'devtools',
      model: 'PC',
      pixelRatio: 2,
      screenWidth: 375,
      screenHeight: 667,
      windowWidth: 375,
      windowHeight: 667,
      statusBarHeight: 44,
      language: 'zh_CN',
      fontSizeSetting: 16,
      system: 'Windows 10',
      theme: 'light'
    });
  }),

  getWindowInfo: jest.fn(() => {
    return Promise.resolve({
      errMsg: 'getWindowInfo:ok',
      pixelRatio: 2,
      windowWidth: 375,
      windowHeight: 667,
      statusBarHeight: 44
    });
  }),

  getAppBaseInfo: jest.fn(() => {
    return Promise.resolve({
      errMsg: 'getAppBaseInfo:ok',
      theme: 'light',
      SDKVersion: '2.19.4',
      language: 'zh_CN'
    });
  })
};

// 模拟全局变量
global.wx = {
  // 网络请求
  request: jest.fn((options) => {
    return Promise.resolve({
      statusCode: 200,
      data: { success: true, data: [] },
      header: {},
      errMsg: 'request:ok'
    });
  }),

  // 登录
  login: jest.fn(() => {
    return Promise.resolve({
      code: `test_wx_code_${Date.now()}`,
      errMsg: 'login:ok'
    });
  }),

  // 获取用户信息
  getUserProfile: jest.fn(() => {
    return Promise.resolve({
      userInfo: {
        nickName: '测试用户',
        avatarUrl: 'https://test.com/avatar.jpg',
        gender: 1,
        language: 'zh_CN',
        city: '测试城市',
        province: '测试省份',
        country: '中国'
      },
      errMsg: 'getUserProfile:ok'
    });
  }),

  // 页面跳转
  navigateTo: jest.fn(() => {
    return Promise.resolve({ errMsg: 'navigateTo:ok' });
  }),

  navigateBack: jest.fn(),

  switchTab: jest.fn(() => {
    return Promise.resolve({ errMsg: 'switchTab:ok' });
  }),

  redirectTo: jest.fn(() => {
    return Promise.resolve({ errMsg: 'redirectTo:ok' });
  }),

  // 提示框
  showToast: jest.fn(() => {
    return Promise.resolve({ errMsg: 'showToast:ok' });
  }),

  hideToast: jest.fn(() => {
    return Promise.resolve({ errMsg: 'hideToast:ok' });
  }),

  showLoading: jest.fn(() => {
    return Promise.resolve({ errMsg: 'showLoading:ok' });
  }),

  hideLoading: jest.fn(() => {
    return Promise.resolve({ errMsg: 'hideLoading:ok' });
  }),

  showModal: jest.fn(() => {
    return Promise.resolve({
      errMsg: 'showModal:ok',
      confirm: true,
      cancel: false
    });
  }),

  // 本地存储
  setStorageSync: jest.fn((key, data) => {
    if (!global.__mockStorage__) {
      global.__mockStorage__ = {};
    }
    global.__mockStorage__[key] = JSON.stringify(data);
  }),

  getStorageSync: jest.fn((key) => {
    if (!global.__mockStorage__) {
      global.__mockStorage__ = {};
    }
    const data = global.__mockStorage__[key];
    return data ? JSON.parse(data) : '';
  }),

  removeStorageSync: jest.fn((key) => {
    if (!global.__mockStorage__) {
      global.__mockStorage__ = {};
    }
    delete global.__mockStorage__[key];
  }),

  stopPullDownRefresh: jest.fn(),

  // 系统信息
  getSystemInfo: jest.fn(() => {
    return Promise.resolve({
      errMsg: 'getSystemInfo:ok',
      platform: 'devtools',
      version: '8.0.5',
      SDKVersion: '2.19.4'
    });
  }),

  getSystemInfoSync: jest.fn(() => ({
    errMsg: 'getSystemInfoSync:ok',
    platform: 'devtools',
    version: '8.0.5',
    SDKVersion: '2.19.4'
  })),

  // 网络状态
  getNetworkType: jest.fn(() => {
    return Promise.resolve({
      errMsg: 'getNetworkType:ok',
      networkType: 'wifi'
    });
  })
};

// 模拟 getApp - 提供与真实 app.js 完全一致的小程序App实例
const mockAppInstance = {
  globalData: {
    userInfo: null,
    token: null,
    baseUrl: 'http://localhost:3000/api', // 开发环境
    systemInfo: null,
    networkType: 'wifi'
  },

  onLaunch: jest.fn(function (options) {
    console.log('小程序启动', options);
  }),

  onShow: jest.fn(function (options) {
    console.log('小程序显示', options);
  }),

  onHide: jest.fn(function () {
    console.log('小程序隐藏');
  }),

  onError: jest.fn(function (error) {
    console.error('小程序错误:', error);
  }),

  // 获取系统信息
  getSystemInfo: jest.fn(function () {
    this.globalData.systemInfo = {
      platform: 'devtools',
      version: '8.0.5',
      SDKVersion: '2.19.4',
      system: 'Windows 10',
      model: 'PC',
      pixelRatio: 2,
      windowWidth: 375,
      windowHeight: 667,
      language: 'zh_CN',
      fontSizeSetting: 16
    };
  }),

  // 监听网络状态
  watchNetworkStatus: jest.fn(function () {
    this.globalData.networkType = 'wifi';
  }),

  // 初始化用户信息
  initUserInfo: jest.fn(function () {
    // 模拟从存储中获取信息
    this.globalData.token = null;
    this.globalData.userInfo = null;
  }),

  // 自动登录
  autoLogin: jest.fn(function () {
    console.log('模拟自动登录');
  }),

  // 登录
  login: jest.fn(function (code, userInfo) {
    console.log('模拟登录');
  }),

  // 检查更新
  checkUpdate: jest.fn(function () {
    console.log('模拟检查更新');
  }),

  // 统一请求方法
  request: jest.fn(function (options) {
    console.log('模拟请求');
    return Promise.resolve({ success: true, data: {} });
  }),

  // 清除用户信息
  clearUserInfo: jest.fn(function () {
    this.globalData.token = null;
    this.globalData.userInfo = null;
  }),

  // 显示错误提示
  showError: jest.fn(function (message) {
    console.log('模拟错误提示:', message);
  }),

  // 显示成功提示
  showSuccess: jest.fn(function (message) {
    console.log('模拟成功提示:', message);
  })
};

// 设置全局getApp函数
global.getApp = jest.fn(() => mockAppInstance);

// 为模块加载提供支持 - 完全匹配真实API响应格式
global.require = jest.fn((path) => {
  // 模拟require函数以支持commonjs模块
  if (path === '../../utils/api') {
    return {
      poems: {
        getDailyRecommend: jest.fn(() => Promise.resolve({
          success: true,
          data: { id: 1, title: '静夜思', author_name: '李白', dynasty_name: '唐', content: '床前明月光...' }
        })),
        getPopular: jest.fn((limit) => Promise.resolve({
          success: true,
          data: [
            { id: 1, title: '静夜思', author_name: '李白', dynasty_name: '唐', views_count: 9999 },
            { id: 2, title: '春晓', author_name: '孟浩然', dynasty_name: '唐', views_count: 8888 }
          ]
        })),
        getList: jest.fn((options) => Promise.resolve({
          success: true,
          data: {
            poems: [
              { id: 1, title: '静夜思', author_name: '李白', dynasty_name: '唐' },
              { id: 2, title: '春晓', author_name: '孟浩然', dynasty_name: '唐' }
            ],
            pagination: { page: 1, limit: 20, total: 255161, totalPages: 12759 }
          }
        })),
        getDetail: jest.fn((id) => Promise.resolve({
          success: true,
          data: { id, title: '静夜思', author_name: '李白', dynasty_name: '唐', content: '床前明月光...' }
        })),
        search: jest.fn((keyword, options) => Promise.resolve({
          success: true,
          data: {
            poems: [{ id: 1, title: '静夜思', author_name: '李白' }],
            pagination: { page: 1, limit: 20, total: 1, totalPages: 1 }
          }
        })),
        toggleFavorite: jest.fn((poemId) => Promise.resolve({
          success: true,
          message: '收藏成功',
          data: { favorited: true, poemId }
        })),
        getFavorites: jest.fn((page, limit) => Promise.resolve({
          success: true,
          data: {
            poems: [{ id: 1, title: '静夜思', author_name: '李白' }],
            pagination: { page: 1, limit: 20, total: 1, totalPages: 1 }
          }
        })),
        getCategories: jest.fn(() => Promise.resolve({
          success: true,
          data: [
            { id: 'elementary', name: '小学必背', description: '小学阶段必背古诗词' },
            { id: 'tang', name: '唐诗', description: '唐代经典诗词' },
            { id: 'song', name: '宋词', description: '宋代经典词作' }
          ]
        }))
      },
      learning: {
        getStats: jest.fn(() => Promise.resolve({
          success: true,
          data: {
            totalPoems: 5,
            learnedPoems: 2,
            studyDays: 7,
            correctRate: 85,
            totalTime: 1200,
            todayDuration: 300
          }
        })),
        recordProgress: jest.fn((data) => Promise.resolve({
          success: true,
          message: '学习进度记录成功',
          data: { id: 1, progress: 50 }
        })),
        getHistory: jest.fn((page, limit) => Promise.resolve({
          success: true,
          data: {
            records: [
              { id: 1, poemTitle: '静夜思', studyTime: '2025-11-19T10:00:00Z', score: 95 }
            ],
            pagination: { page: 1, limit: 20, total: 1 }
          }
        }))
      },
      auth: {
        login: jest.fn((code, userInfo) => Promise.resolve({
          success: true,
          message: '登录成功',
          data: {
            token: 'test_jwt_token_12345',
            refreshToken: 'test_refresh_token_12345',
            user: {
              id: 1,
              nickName: userInfo?.nickName || '测试用户',
              avatarUrl: userInfo?.avatarUrl || 'https://test.com/avatar.jpg',
              points: 100,
              level: 1
            }
          }
        })),
        logout: jest.fn(() => Promise.resolve({
          success: true,
          message: '退出登录成功'
        })),
        refreshToken: jest.fn((refreshToken) => Promise.resolve({
          success: true,
          data: {
            token: 'new_jwt_token_67890',
            refreshToken: 'new_refresh_token_67890'
          }
        })),
        getUserInfo: jest.fn((token) => Promise.resolve({
          success: true,
          data: {
            id: 1,
            nickName: '测试用户',
            avatarUrl: 'https://test.com/avatar.jpg',
            points: 100,
            level: 1,
            studyDays: 7
          }
        }))
      },
      users: {
        getProfile: jest.fn((userId) => Promise.resolve({
          success: true,
          data: {
            id: userId,
            nickName: '测试用户',
            avatarUrl: 'https://test.com/avatar.jpg',
            points: 100,
            level: 1,
            studyDays: 7,
            totalTime: 3600,
            achievements: [
              { id: 1, name: '初学者', description: '完成第一首诗词学习' },
              { id: 2, name: '坚持者', description: '连续学习7天' }
            ]
          }
        })),
        updateProfile: jest.fn((userId, data) => Promise.resolve({
          success: true,
          message: '更新成功',
          data: { id: userId, ...data }
        })),
        getLeaderboard: jest.fn((type, limit) => Promise.resolve({
          success: true,
          data: [
            { rank: 1, userId: 1, nickName: '用户1', avatarUrl: '', points: 1500 },
            { rank: 2, userId: 2, nickName: '用户2', avatarUrl: '', points: 1200 },
            { rank: 3, userId: 3, nickName: '用户3', avatarUrl: '', points: 1000 }
          ]
        }))
      },
      games: {
        play: jest.fn((gameData) => Promise.resolve({
          success: true,
          message: '游戏数据保存成功',
          data: {
            id: 1,
            score: gameData.score,
            gameType: gameData.gameType,
            timeSpent: gameData.timeSpent,
            correctAnswers: 8,
            totalQuestions: 10
          }
        })),
        getHistory: jest.fn((gameType, page, limit) => Promise.resolve({
          success: true,
          data: {
            games: [
              { id: 1, gameType, score: 95, timeSpent: 120, playedAt: '2025-11-19T10:00:00Z' }
            ],
            pagination: { page: 1, limit: 20, total: 1 }
          }
        }))
      }
    };
  }

  if (path === '../../utils/auth') {
    return {
      login: jest.fn(),
      logout: jest.fn(),
      isAuthenticated: jest.fn(() => false),
      getToken: jest.fn(() => null),
      refreshToken: jest.fn()
    };
  }

  if (path === '../../utils/mockData') {
    return {
      mockPoems: [
        {
          id: 1,
          title: '静夜思',
          author_name: '李白',
          dynasty_name: '唐',
          content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。',
          difficulty: 1,
          grade: '小学',
          category: '思乡'
        },
        {
          id: 2,
          title: '春晓',
          author_name: '孟浩然',
          dynasty_name: '唐',
          content: '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。',
          difficulty: 1,
          grade: '小学',
          category: '春天'
        }
      ],
      getMockResponse: jest.fn((endpoint, params) => {
        return Promise.resolve({ success: true, data: {}, message: 'Mock response' });
      })
    };
  }

  // 默认返回空对象
  return {};
});

// 模拟 getCurrentPages
global.getCurrentPages = jest.fn(() => []);

// 模拟 Page - 增强版本，正确绑定所有方法
global.Page = jest.fn((options) => {
  const page = {
    data: options.data || {},
    onLoad: options.onLoad || (() => {}),
    onReady: options.onReady || (() => {}),
    onShow: options.onShow || (() => {}),
    onHide: options.onHide || (() => {}),
    onUnload: options.onUnload || (() => {}),
    onPullDownRefresh: options.onPullDownRefresh || (() => {}),
    onReachBottom: options.onReachBottom || (() => {}),
    onShareAppMessage: options.onShareAppMessage || (() => {}),
    onPageScroll: options.onPageScroll || (() => {}),
    onResize: options.onResize || (() => {}),
    onTabItemTap: options.onTabItemTap || (() => {}),
    setData: jest.fn(function(newData, callback) {
      Object.assign(this.data, newData);
      if (callback) callback();
    }),
    $forceUpdate: jest.fn()
  };

  // 将所有自定义方法绑定到page对象，包括 initPage 等
  Object.keys(options).forEach(key => {
    if (typeof options[key] === 'function') {
      // 绑定所有方法，包括生命周期方法
      page[key] = options[key].bind(page);
    }
  });

  // 确保页面方法可以通过 this 访问
  Object.setPrototypeOf(page, options);

  return page;
});

// 模拟 Component
global.Component = jest.fn((options) => ({
  data: options.data || {},
  properties: options.properties || {},
  methods: options.methods || {},
  behaviors: options.behaviors || [],
  created: options.created || (() => {}),
  attached: options.attached || (() => {}),
  ready: options.ready || (() => {}),
  moved: options.moved || (() => {}),
  detached: options.detached || (() => {}),
  relations: options.relations || {},
  externalClasses: options.externalClasses || [],
  options: options.options || {},
  lifetimes: options.lifetimes || {},
  pageLifetimes: options.pageLifetimes || {}
}));

// 模拟 App
global.App = jest.fn((options) => ({
  onLaunch: options.onLaunch || (() => {}),
  onShow: options.onShow || (() => {}),
  onHide: options.onHide || (() => {}),
  onError: options.onError || (() => {}),
  globalData: options.globalData || {}
}));

// 模拟 console（减少测试输出）
const originalConsole = console;
global.console = {
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
  debug: jest.fn()
};

// 测试完成后恢复console
afterAll(() => {
  global.console = originalConsole;
});

// 测试超时
jest.setTimeout(20000);

// 清理模拟存储
beforeEach(() => {
  global.__mockStorage__ = {};
  jest.clearAllMocks();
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

  // 生成时间戳
  timestamp: () => Date.now(),

  // 等待指定时间
  sleep: (ms) => new Promise(resolve => setTimeout(resolve, ms)),

  // 模拟页面数据
  createMockPageData: (data = {}) => ({
    loading: false,
    list: [],
    ...data
  }),

  // 模拟API响应
  createMockApiResponse: (data = null, success = true, message = 'success') => ({
    success,
    message,
    data,
    timestamp: Date.now()
  })
};