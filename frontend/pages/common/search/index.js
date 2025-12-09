// 搜索页面 - 支持翻页功能
// 每页显示10条数据

Page({
  data: {
    keyword: '',
    currentKeyword: '',
    poems: [],
    loading: false,
    hasSearched: false,
    currentPage: 1,
    pageSize: 10,
    pagination: {
      current_page: 1,
      per_page: 10,
      total: 0,
      total_pages: 0,
      has_next: false,
      has_prev: false,
      next_page: null,
      prev_page: null
    },
    // 搜索建议
    hotKeywords: ['李白', '杜甫', '苏轼', '春天', '梅花', '月亮', '友情', '思乡'],
    hotTags: ['写景', '抒情', '咏物', '田园', '边塞', '爱情', '山水', '怀古', '离别', '思乡'],
    // 搜索历史
    searchHistory: []
  },

  onLoad: function (options) {
    console.log('📱 搜索页面加载')

    // 获取传入的搜索关键词
    if (options.keyword) {
      this.setData({
        keyword: options.keyword,
        currentKeyword: options.keyword
      })
      this.performSearch(options.keyword)
    }

    // 加载搜索历史
    this.loadSearchHistory()
  },

  onShow: function () {
    // 每次显示页面时刷新搜索历史
    this.loadSearchHistory()
  },

  // 加载搜索历史
  loadSearchHistory: function () {
    try {
      const history = wx.getStorageSync('searchHistory') || []
      this.setData({ searchHistory: history.slice(0, 10) }) // 最多显示10条
    } catch (error) {
      console.error('加载搜索历史失败:', error)
    }
  },

  // 保存搜索历史
  saveSearchHistory: function (keyword) {
    if (!keyword || keyword.trim() === '') return

    try {
      let history = wx.getStorageSync('searchHistory') || []

      // 移除重复的关键词
      history = history.filter(item => item !== keyword.trim())

      // 添加到开头
      history.unshift(keyword.trim())

      // 最多保存20条
      history = history.slice(0, 20)

      wx.setStorageSync('searchHistory', history)
      this.setData({ searchHistory: history.slice(0, 10) })
    } catch (error) {
      console.error('保存搜索历史失败:', error)
    }
  },

  // 清除搜索历史
  onClearHistory: function () {
    wx.showModal({
      title: '提示',
      content: '确定要清空搜索历史吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.removeStorageSync('searchHistory')
            this.setData({ searchHistory: [] })
          } catch (error) {
            console.error('清空搜索历史失败:', error)
          }
        }
      }
    })
  },

  // 搜索输入处理
  onSearchInput: function (e) {
    const keyword = e.detail.value
    this.setData({ keyword })
  },

  // 搜索确认
  onSearchConfirm: function (e) {
    const keyword = e.detail.value.trim()
    if (keyword) {
      this.performSearch(keyword)
    }
  },

  // 执行搜索
  performSearch: function (keyword) {
    const trimmedKeyword = keyword.trim()

    if (!trimmedKeyword) {
      wx.showToast({
        title: '请输入搜索关键词',
        icon: 'none'
      })
      return
    }

    console.log('🔍 执行搜索:', trimmedKeyword)

    this.setData({
      currentKeyword: trimmedKeyword,
      currentPage: 1,
      hasSearched: true
    })

    // 保存到搜索历史
    this.saveSearchHistory(trimmedKeyword)

    // 执行搜索
    this.searchPoems(trimmedKeyword, 1)
  },

  // 搜索诗词
  searchPoems: function (keyword, page = 1) {
    console.log('🔍 搜索诗词，关键词:', keyword, '页码:', page)
    this.setData({ loading: true })

    // 获取应用实例
    const app = getApp()
    const baseUrl = (app && app.globalData && app.globalData.baseUrl) || 'http://localhost:3000/api'
    const fullUrl = `${baseUrl}/poems/search`

    const params = {
      keyword: keyword,
      page: page,
      limit: this.data.pageSize
    }

    console.log('🌐 搜索请求URL:', fullUrl, '参数:', params)

    wx.request({
      url: fullUrl,
      method: 'GET',
      data: params,
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        console.log('✅ 搜索响应:', res)

        if (res.statusCode === 200) {
          const data = res.data
          if (data.success) {
            const result = data.data
            const poems = result.poems || []
            // 适配后端返回的旧格式分页数据
            const backendPagination = result.pagination || {}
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
              poems: poems,
              pagination: pagination,
              currentPage: page,
              loading: false
            })
            console.log('✅ 搜索成功，找到', poems.length, '首诗词')
          } else {
            console.error('❌ 搜索API返回失败:', data.message)
            wx.showToast({
              title: data.message || '搜索失败',
              icon: 'none'
            })
            this.setData({ loading: false })
          }
        } else {
          console.error('❌ 搜索HTTP错误:', res.statusCode)
          wx.showToast({
            title: `搜索失败 (${res.statusCode})`,
            icon: 'none'
          })
          this.setData({ loading: false })
        }
      },
      fail: (err) => {
        console.error('❌ 搜索网络请求失败:', err)
        wx.showToast({
          title: '网络连接失败，请检查网络',
          icon: 'none'
        })
        this.setData({ loading: false })
      }
    })
  },

  // 清除搜索
  onClearSearch: function () {
    console.log('🗑️ 清除搜索')
    this.setData({
      keyword: '',
      poems: [],
      hasSearched: false,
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
    })
  },

  // 翻页处理
  onPageChange: function (e) {
    const page = e.detail.page
    console.log('📄 搜索翻页到:', page)

    this.setData({ currentPage: page })
    this.searchPoems(this.data.currentKeyword, page)

    // 滚动到页面顶部
    wx.pageScrollTo({
      scrollTop: 0,
      duration: 300
    })
  },

  // 搜索建议点击
  onSuggestionTap: function (e) {
    const keyword = e.currentTarget.dataset.keyword
    this.setData({ keyword })
    this.performSearch(keyword)
  },

  // 搜索历史点击
  onHistoryTap: function (e) {
    const keyword = e.currentTarget.dataset.keyword
    this.setData({ keyword })
    this.performSearch(keyword)
  },

  // 查看热门诗词
  onViewPopular: function () {
    wx.switchTab({
      url: '/pages/poem/list/index'
    })
  },

  // 点击诗词
  onPoemTap: function (e) {
    const id = e.currentTarget.dataset.id
    console.log('📖 点击诗词:', id)
    wx.navigateTo({
      url: `/pages/poem/detail/index?id=${id}`
    })
  },

  // 下拉刷新
  onPullDownRefresh: function () {
    console.log('🔄 搜索页面下拉刷新')
    if (this.data.hasSearched && this.data.currentKeyword) {
      this.setData({ currentPage: 1 })
      this.searchPoems(this.data.currentKeyword, 1).then(() => {
        wx.stopPullDownRefresh()
      }).catch(() => {
        wx.stopPullDownRefresh()
      })
    } else {
      wx.stopPullDownRefresh()
    }
  },

  // 分享功能
  onShareAppMessage: function () {
    if (this.data.hasSearched && this.data.currentKeyword) {
      return {
        title: `搜索"${this.data.currentKeyword}"相关的诗词 - 诗词学堂`,
        path: `/pages/common/search/index?keyword=${encodeURIComponent(this.data.currentKeyword)}`,
        imageUrl: '/assets/images/shares/share-search.png'
      }
    } else {
      return {
        title: '搜索诗词 - 诗词学堂',
        path: '/pages/common/search/index',
        imageUrl: '/assets/images/shares/share-search.png'
      }
    }
  }
})