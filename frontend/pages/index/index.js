// 简化版本的首页
// 专注于修复API模块加载问题

const app = getApp()

Page({
  data: {
    userInfo: null,
    dailyPoem: null,
    popularPoems: [],
    learningStats: null,
    loading: false,
    currentPage: 1,
    pageSize: 10,
    // 请求节流控制
    lastRequestTime: 0,
    requestCooldown: 2000, // 2秒冷却时间
    isRefreshing: false,
    pagination: {
      current_page: 1,
      per_page: 10,
      total: 0,
      total_pages: 0,
      has_next: false,
      has_prev: false,
      next_page: null,
      prev_page: null
    }
  },

  onLoad: function (options) {
    console.log('📱 首页加载')
    this.initPage()
  },

  onShow: function () {
    // 节流控制，避免频繁刷新
    const now = Date.now();
    if (now - this.data.lastRequestTime < this.data.requestCooldown) {
      console.log('⏰ 跳过刷新，距离上次请求时间太短');
      return;
    }

    // 避免重复刷新
    if (this.data.isRefreshing) {
      console.log('⏳ 正在刷新中，跳过重复请求');
      return;
    }

    console.log('📱 页面显示，刷新数据');
    this.setData({
      lastRequestTime: now
    });
    this.refreshData();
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
    if (this.data.isRefreshing) {
      console.log('⏳ 正在刷新中，跳过重复请求');
      return;
    }

    this.setData({
      isRefreshing: true,
      loading: true
    });

    try {
      console.log('🔄 开始刷新数据...');

      // 串行执行，避免并发请求
      await this.loadDailyRecommend();

      // 添加小延迟，避免请求过于频繁
      await new Promise(resolve => setTimeout(resolve, 500));

      await this.loadPopularPoems();

      // 如果用户已登录，加载学习统计
      if (app.globalData.userInfo) {
        // 再添加延迟
        await new Promise(resolve => setTimeout(resolve, 500));
        await this.loadLearningStats();
      }

      console.log('✅ 数据刷新完成');
    } catch (error) {
      console.error('❌ 刷新数据失败:', error);
    } finally {
      this.setData({
        isRefreshing: false,
        loading: false
      });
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
        timeout: 10000, // 10秒超时
        success: (res) => {
          console.log('✅ API响应:', res)

          // 处理429错误
          if (res.statusCode === 429) {
            console.warn('⚠️ 请求过于频繁 (429)');
            reject(new Error('请求过于频繁，请稍后再试'));
            return;
          }

          if (res.statusCode === 200) {
            // 兼容不同的响应格式
            if (res.data && (res.data.success || res.data.data !== undefined)) {
              resolve(res.data);
            } else {
              // 如果没有success字段但有data，也算成功
              resolve(res.data);
            }
          } else {
            reject(new Error(`HTTP ${res.statusCode}: ${res.data?.message || 'API请求失败'}`));
          }
        },
        fail: (err) => {
          console.error('❌ 网络请求失败:', err)
          reject(new Error(`网络请求失败: ${err.errMsg || '未知错误'}`))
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
    // 防止频繁点击
    if (this.data.isRefreshing) {
      wx.showToast({
        title: '正在处理中...',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({
      title: '换一首中...'
    })

    this.loadDailyRecommend().then(() => {
      wx.hideLoading()
      wx.showToast({
        title: '已换一首',
        icon: 'success'
      })
    }).catch((error) => {
      wx.hideLoading()
      console.error('刷新推荐失败:', error);
      wx.showToast({
        title: error.message || '网络错误',
        icon: 'none',
        duration: 2000
      })
    })
  },

  // 加载热门诗词
  loadPopularPoems: async function (page = 1) {
    try {
      const res = await this.makeRequest('/poems/popular/list', {
        page: page,
        limit: this.data.pageSize
      })

      const poems = res.data?.poems || res.data || []
      // 适配后端返回的旧格式分页数据
      const backendPagination = res.data?.pagination || {}
      const pagination = {
        current_page: backendPagination.page || backendPagination.current_page || page,
        per_page: backendPagination.limit || backendPagination.per_page || this.data.pageSize,
        total: backendPagination.total || poems.length,
        total_pages: backendPagination.pages || backendPagination.total_pages || Math.ceil((backendPagination.total || poems.length) / (backendPagination.limit || this.data.pageSize)),
        has_next: backendPagination.has_next || (backendPagination.page || page) < (backendPagination.pages || 1),
        has_prev: backendPagination.has_prev || (backendPagination.page || page) > 1,
        next_page: backendPagination.next_page || ((backendPagination.page || page) < (backendPagination.pages || 1) ? (backendPagination.page || page) + 1 : null),
        prev_page: backendPagination.prev_page || ((backendPagination.page || page) > 1 ? (backendPagination.page || page) - 1 : null)
      }

      this.setData({
        popularPoems: poems,
        pagination: pagination,
        currentPage: page
      })
      console.log('✅ 热门诗词加载成功，页码:', page, '数量:', poems.length)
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
        ],
        pagination: {
          current_page: 1,
          per_page: this.data.pageSize,
          total: 2,
          total_pages: 1,
          has_next: false,
          has_prev: false,
          next_page: null,
          prev_page: null
        }
      })
    }
  },

  // 热门诗词翻页处理
  onPopularPageChange: function (e) {
    const page = e.detail.page
    console.log('📄 热门诗词翻页到:', page)
    this.loadPopularPoems(page)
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
      imageUrl: '/assets/images/shares/share-banner.png'
    }
  },

  // 分享到朋友圈
  onShareTimeline: function () {
    return {
      title: '诗词学堂 - 让孩子爱上古诗词',
      imageUrl: '/assets/images/shares/share-banner.png'
    }
  }
})