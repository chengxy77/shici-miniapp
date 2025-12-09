// 简化版本的首页
// 专注于修复API模块加载问题

const app = getApp()

Page({
  data: {
    userInfo: null,
    dailyPoem: null,
    popularPoems: [],
    learningStats: null,
    loading: false
  },

  onLoad: function (options) {
    console.log('📱 首页加载')
    this.initPage()
  },

  onShow: function () {
    // 每次显示页面时刷新数据
    this.refreshData()
  },

  onPullDownRefresh: function () {
    this.refreshData().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  // 初始化页面
  initPage: function () {
    this.setData({
      userInfo: app.globalData.userInfo
    })

    // 加载页面数据
    this.loadDailyRecommend()
    this.loadPopularPoems()

    // 如果用户已登录，加载学习统计
    if (app.globalData.userInfo) {
      this.loadLearningStats()
    }
  },

  // 刷新数据
  refreshData: async function () {
    try {
      await Promise.all([
        this.loadDailyRecommend(),
        this.loadPopularPoems()
      ])

      if (app.globalData.userInfo) {
        await this.loadLearningStats()
      }
    } catch (error) {
      console.error('刷新数据失败:', error)
    }
  },

  // 通用的API请求方法
  makeRequest: function (endpoint, params = {}) {
    return new Promise((resolve, reject) => {
      const baseUrl = (app && app.globalData && app.globalData.baseUrl) || 'http://localhost:3000/api'
      const fullUrl = `${baseUrl}${endpoint}`

      console.log('🌐 请求URL:', fullUrl, '参数:', params)

      wx.request({
        url: fullUrl,
        method: 'GET',
        data: params,
        header: {
          'Content-Type': 'application/json'
        },
        success: (res) => {
          console.log('✅ API响应:', res)
          if (res.statusCode === 200 && res.data.success) {
            resolve(res.data)
          } else {
            reject(new Error(res.data?.message || 'API请求失败'))
          }
        },
        fail: (err) => {
          console.error('❌ 网络请求失败:', err)
          reject(err)
        }
      })
    })
  },

  // 加载每日推荐
  loadDailyRecommend: async function () {
    try {
      const res = await this.makeRequest('/poems/daily/recommend')
      const poem = res.data
      if (poem && poem.content) {
        poem.content = poem.content.length > 50
          ? poem.content.substring(0, 50) + '...'
          : poem.content
      }

      this.setData({
        dailyPoem: poem
      })
      console.log('✅ 每日推荐加载成功')
    } catch (error) {
      console.error('加载每日推荐失败:', error)
      // 设置默认推荐诗词
      this.setData({
        dailyPoem: {
          id: 1,
          title: '静夜思',
          author_name: '李白',
          dynasty_name: '唐',
          content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。'
        }
      })
    }
  },

  // 刷新推荐
  onRefreshRecommend: function () {
    wx.showLoading({
      title: '换一首中...'
    })

    this.loadDailyRecommend().then(() => {
      wx.hideLoading()
      wx.showToast({
        title: '已换一首',
        icon: 'success'
      })
    }).catch(() => {
      wx.hideLoading()
      wx.showToast({
        title: '网络错误',
        icon: 'none'
      })
    })
  },

  // 加载热门诗词
  loadPopularPoems: async function () {
    try {
      const res = await this.makeRequest('/poems/popular/list', { limit: 5 })
      this.setData({
        popularPoems: res.data || []
      })
      console.log('✅ 热门诗词加载成功')
    } catch (error) {
      console.error('加载热门诗词失败:', error)
      // 设置默认数据
      this.setData({
        popularPoems: [
          {
            id: 1,
            title: '静夜思',
            author_name: '李白',
            dynasty_name: '唐',
            views_count: 9999
          },
          {
            id: 2,
            title: '春晓',
            author_name: '孟浩然',
            dynasty_name: '唐',
            views_count: 8888
          }
        ]
      })
    }
  },

  // 加载学习统计
  loadLearningStats: async function () {
    if (!app.globalData.userInfo) return

    try {
      const res = await this.makeRequest('/learning/stats')
      const stats = res.data
      // 转换时长为分钟
      if (stats && stats.today_duration) {
        stats.today_duration = Math.floor(stats.today_duration / 60)
      }

      this.setData({
        learningStats: stats
      })
      console.log('✅ 学习统计加载成功')
    } catch (error) {
      console.error('加载学习统计失败:', error)
      // 设置默认数据
      this.setData({
        learningStats: {
          totalPoems: 5,
          learnedPoems: 2,
          studyDays: 7,
          correctRate: 85
        }
      })
    }
  },

  // 点击诗词
  onPoemTap: function (e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/poem/detail/index?id=${id}`
    })
  },

  // 开始学习
  onStartStudy: function (e) {
    const id = e.currentTarget.dataset.id

    // 检查用户是否登录
    if (!app.globalData.userInfo) {
      wx.showModal({
        title: '提示',
        content: '需要登录后才能开始学习',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            app.autoLogin()
          }
        }
      })
      return
    }

    wx.navigateTo({
      url: `/pages/poem/study/index?id=${id}`
    })
  },

  // 菜单点击
  onMenuTap: function (e) {
    const page = e.currentTarget.dataset.page

    switch (page) {
      case 'poem-list':
        wx.switchTab({
          url: '/pages/poem/list/index'
        })
        break

      case 'game-list':
        wx.switchTab({
          url: '/pages/game/chain/index'
        })
        break

      case 'study-history':
        if (!app.globalData.userInfo) {
          this.showLoginTip()
          return
        }
        wx.navigateTo({
          url: '/pages/user/profile/index?tab=history'
        })
        break

      case 'favorites':
        if (!app.globalData.userInfo) {
          this.showLoginTip()
          return
        }
        wx.navigateTo({
          url: '/pages/user/favorites/index'
        })
        break
    }
  },

  // 查看更多统计
  onMoreStats: function () {
    if (!app.globalData.userInfo) {
      this.showLoginTip()
      return
    }

    wx.navigateTo({
      url: '/pages/user/profile/index?tab=stats'
    })
  },

  // 查看更多热门
  onMorePopular: function () {
    wx.switchTab({
      url: '/pages/poem/list/index'
    })
  },

  // 显示登录提示
  showLoginTip: function () {
    wx.showModal({
      title: '提示',
      content: '需要登录后才能查看',
      confirmText: '去登录',
      success: (res) => {
        if (res.confirm) {
          app.autoLogin()
        }
      }
    })
  },

  // 分享功能
  onShareAppMessage: function () {
    return {
      title: '诗词学堂 - 让孩子爱上古诗词',
      path: '/pages/index/index',
      imageUrl: '/images/share-banner.png'
    }
  },

  // 分享到朋友圈
  onShareTimeline: function () {
    return {
      title: '诗词学堂 - 让孩子爱上古诗词',
      imageUrl: '/images/share-banner.png'
    }
  }
})