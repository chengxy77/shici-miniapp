/**
 * 模拟微信小程序环境
 */

// 模拟getApp函数
global.getApp = function() {
  return {
    globalData: {
      baseUrl: 'http://localhost:3000'
    },
    getUserInfo: function() {
      return { id: 1, nickname: '测试用户' };
    }
  };
};

// 模拟wx API
global.wx = {
  getStorageSync: function(key) {
    const mockStorage = {
      'poetry_link_game_state': null,
      'poetry_battle_session': null
    };
    return mockStorage[key];
  },

  setStorageSync: function(key, value) {
    // 模拟存储
    return true;
  },

  removeStorageSync: function(key) {
    return true;
  },

  request: function(options) {
    return new Promise((resolve, reject) => {
      // 模拟成功响应
      setTimeout(() => {
        if (options.url.includes('/poems/random')) {
          resolve({
            statusCode: 200,
            data: [{
              id: 1,
              title: '静夜思',
              author_name: '李白',
              dynasty_id: 5,
              content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。',
              content_with_pinyin: 'chuáng qián míng yuè guāng'
            }]
          });
        } else if (options.url.includes('/poems/candidates')) {
          resolve({
            statusCode: 200,
            data: [
              {
                id: 2,
                title: '春晓',
                author_name: '孟浩然',
                dynasty_id: 5,
                content: '春眠不觉晓，处处闻啼鸟。',
                content_with_pinyin: 'chūn mián bù jué xiǎo'
              }
            ]
          });
        } else {
          resolve({
            statusCode: 200,
            data: []
          });
        }
      }, 100);
    });
  },

  navigateTo: function(options) {
    return Promise.resolve();
  },

  navigateBack: function() {
    return Promise.resolve();
  },

  showToast: function(options) {
    return Promise.resolve();
  },

  showModal: function(options) {
    return new Promise((resolve) => {
      resolve({ confirm: true, cancel: false });
    });
  },

  showLoading: function(options) {
    return Promise.resolve();
  },

  hideLoading: function() {
    return Promise.resolve();
  },

  stopPullDownRefresh: function() {
    return Promise.resolve();
  }
};

// 模拟Page函数
global.Page = function(pageObject) {
  // 返回页面对象，用于测试
  if (!pageObject) return {};

  // 确保所有方法都正确绑定
  const result = Object.assign({}, pageObject);

  // 确保data属性存在
  if (!result.data) {
    result.data = {};
  }

  return result;
};

console.log('微信小程序环境已模拟');