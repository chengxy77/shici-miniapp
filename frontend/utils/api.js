/**
 * API接口封装
 * 符合微信小程序开发规范
 */
const requestUtil = require('./request')

let getMockResponse = null
try {
  const mockDataModule = require('./mockData')
  getMockResponse = mockDataModule.getMockResponse
} catch (error) {
  console.warn('⚠️ 无法加载mockData模块，将使用真实API:', error.message)
}

const request = (options) => {
  return new Promise((resolve, reject) => {
    const app = getApp()

    // 开发环境使用模拟数据
    // 检测是否在小程序开发环境中
    const isWeChatDevTool = typeof wx !== 'undefined' && wx.getSystemInfoSync
    const useMockData = isWeChatDevTool // 在小程序开发工具中使用模拟数据

    console.log('🔧 API请求:', options.url, '使用模拟数据:', useMockData)

    if (useMockData && getMockResponse) {
      // 使用模拟数据
      console.log('📦 使用模拟数据响应:', options.url)
      getMockResponse(options.url, options.data || {})
        .then(resolve)
        .catch(reject)
      return
    }

    // 使用标准化的request工具
    if (requestUtil) {
      requestUtil.request(options.url, {
        method: options.method || 'GET',
        data: options.data || {},
        header: options.header || {},
        showLoading: options.showLoading !== false,
        showError: options.showError !== false
      }).then(resolve).catch(reject)
    } else if (app && app.request) {
      app.request(options).then(resolve).catch(reject)
    } else {
      reject(new Error('请求工具未初始化'))
    }
  })
}

// 认证相关API
const auth = {
  // 微信登录
  login: (code, userInfo) => {
    return request({
      url: '/auth/login',
      method: 'POST',
      data: { code, userInfo }
    })
  },

  // 获取用户信息
  getUserInfo: () => {
    return request({
      url: '/auth/user',
      method: 'GET'
    })
  },

  // 绑定手机号
  bindPhone: (phone) => {
    return request({
      url: '/auth/bind-phone',
      method: 'POST',
      data: { phone }
    })
  }
}

// 诗词相关API
const poems = {
  // 获取诗词列表
  getList: (params) => {
    return request({
      url: '/poems',
      method: 'GET',
      data: params
    })
  },

  // 获取诗词详情
  getDetail: (id) => {
    return request({
      url: `/poems/${id}`,
      method: 'GET'
    })
  },

  // 获取每日推荐
  getDailyRecommend: () => {
    return request({
      url: '/poems/daily/recommend',
      method: 'GET'
    })
  },

  // 搜索诗词
  search: (params) => {
    return request({
      url: '/poems/search',
      method: 'GET',
      data: params
    })
  },

  // 获取热门诗词
  getPopular: (limit = 10) => {
    return request({
      url: '/poems/popular/list',
      method: 'GET',
      data: { limit }
    })
  },

  // 收藏/取消收藏
  toggleFavorite: (poemId) => {
    return request({
      url: '/poems/favorite',
      method: 'POST',
      data: { poemId }
    })
  },

  // 获取收藏列表
  getFavorites: (params) => {
    return request({
      url: '/poems/favorites/list',
      method: 'GET',
      data: params
    })
  }
}

// 学习相关API
const learning = {
  // 开始学习
  start: (poemId) => {
    return request({
      url: '/learning/start',
      method: 'POST',
      data: { poemId }
    })
  },

  // 更新学习进度
  updateProgress: (data) => {
    return request({
      url: '/learning/progress',
      method: 'PUT',
      data
    })
  },

  // 获取学习记录
  getRecord: (poemId) => {
    return request({
      url: `/learning/record/${poemId}`,
      method: 'GET'
    })
  },

  // 获取学习统计
  getStats: () => {
    return request({
      url: '/learning/stats',
      method: 'GET'
    })
  },

  // 获取学习历史
  getHistory: (params) => {
    return request({
      url: '/learning/history',
      method: 'GET',
      data: params
    })
  },

  // 获取复习推荐
  getReview: (limit = 5) => {
    return request({
      url: '/learning/review',
      method: 'GET',
      data: { limit }
    })
  },

  // 完成学习
  complete: (poemId) => {
    return request({
      url: '/learning/complete',
      method: 'POST',
      data: { poemId }
    })
  }
}

// 用户相关API
const users = {
  // 获取排行榜
  getLeaderboard: (type = 'points', limit = 10) => {
    return request({
      url: '/users/leaderboard',
      method: 'GET',
      data: { type, limit }
    })
  }
}

// 家长相关API
const parents = {
  // 获取孩子列表
  getChildren: () => {
    return request({
      url: '/parents/children',
      method: 'GET'
    })
  },

  // 创建孩子账号
  createChild: (data) => {
    return request({
      url: '/parents/children',
      method: 'POST',
      data
    })
  },

  // 获取学习报告
  getReport: (childId, days = 7) => {
    return request({
      url: `/parents/report/${childId}`,
      method: 'GET',
      data: { days }
    })
  }
}

// 游戏相关API
const games = {
  // 开始游戏
  play: (data) => {
    return request({
      url: '/games/play',
      method: 'POST',
      data
    })
  }
}

module.exports = {
  request,
  auth,
  poems,
  learning,
  users,
  parents,
  games
}