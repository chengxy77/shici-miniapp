// 诗词列表页面 - 支持翻页功能
// 每页显示10条数据

Page({
  data: {
    poems: [],
    loading: false,
    keyword: '',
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
    }
  },

  onLoad: function (options) {
    console.log('📱 诗词列表页面加载')
    this.setData({
      keyword: options.keyword || '',
      currentPage: parseInt(options.page) || 1
    })
    this.loadPoems()
  },

  onShow: function () {
    // 页面显示时刷新数据
    this.refreshPoems()
  },

  // 加载诗词列表
  loadPoems: function (page = 1, keyword = '') {
    console.log('🔧 开始加载诗词列表，页码:', page, '关键词:', keyword)
    this.setData({ loading: true })

    // 获取应用实例
    const app = getApp()
    const baseUrl = (app && app.globalData && app.globalData.baseUrl) || 'http://localhost:3000/api'

    // 根据是否有关键词选择不同的API端点
    const endpoint = keyword ? '/poems/search' : '/poems'
    const fullUrl = `${baseUrl}${endpoint}`

    const params = {
      page: page,
      limit: this.data.pageSize
    }

    if (keyword) {
      params.keyword = keyword.trim()
    }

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

        if (res.statusCode === 200) {
          const data = res.data
          if (data.success) {
            const result = data.data
            const poems = result.poems || result || []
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
            console.log('✅ 诗词加载成功，数量:', poems.length)
            console.log('📊 分页信息:', pagination)
            console.log('🔢 翻页条件检查:', {
              'poems.length > 0': poems.length > 0,
              'pagination.total_pages > 1': pagination.total_pages > 1,
              'total_pages': pagination.total_pages,
              '应该显示翻页': poems.length > 0 && pagination.total_pages > 1
            })
          } else {
            console.error('❌ API返回失败:', data.message)
            wx.showToast({
              title: data.message || '获取数据失败',
              icon: 'none'
            })
            this.setData({ loading: false })
          }
        } else {
          console.error('❌ HTTP错误:', res.statusCode)
          wx.showToast({
            title: `请求失败 (${res.statusCode})`,
            icon: 'none'
          })
          this.setData({ loading: false })
        }
      },
      fail: (err) => {
        console.error('❌ 网络请求失败:', err)
        wx.showToast({
          title: '网络连接失败，请检查网络',
          icon: 'none'
        })
        this.setData({ loading: false })
      }
    })
  },

  // 刷新当前页数据
  refreshPoems: function () {
    this.loadPoems(this.data.currentPage, this.data.keyword)
  },


  // 搜索输入处理
  onSearch: function (e) {
    const keyword = e.detail.value
    this.setData({ keyword })
    console.log('🔍 搜索关键词:', keyword)

    // 防抖处理
    if (this.searchTimer) {
      clearTimeout(this.searchTimer)
    }

    this.searchTimer = setTimeout(() => {
      this.performSearch(keyword)
    }, 500)
  },

  // 执行搜索
  performSearch: function (keyword) {
    const trimmedKeyword = keyword.trim()

    if (!trimmedKeyword) {
      // 如果关键词为空，重新加载所有诗词
      this.setData({ currentPage: 1 })
      this.loadPoems(1, '')
      return
    }

    console.log('🔍 执行搜索，关键词:', trimmedKeyword)
    this.setData({ currentPage: 1 })
    this.loadPoems(1, trimmedKeyword)
  },

  // 清除搜索
  onClearSearch: function () {
    console.log('🗑️ 清除搜索')
    this.setData({
      keyword: '',
      currentPage: 1
    })
    this.loadPoems(1, '')
  },

  // 翻页处理
  onPageChange: function (e) {
    const page = e.detail.page
    console.log('📄 翻页到:', page)

    this.setData({ currentPage: page })
    this.loadPoems(page, this.data.keyword)

    // 滚动到页面顶部
    wx.pageScrollTo({
      scrollTop: 0,
      duration: 300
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
    console.log('🔄 下拉刷新')
    this.setData({ currentPage: 1 })
    this.loadPoems(1, this.data.keyword).then(() => {
      wx.stopPullDownRefresh()
    }).catch(() => {
      wx.stopPullDownRefresh()
    })
  },

  // 页面卸载时清理定时器
  onUnload: function () {
    if (this.searchTimer) {
      clearTimeout(this.searchTimer)
      console.log('🗑️ 清理搜索定时器')
    }
  },

  // 分享功能
  onShareAppMessage: function () {
    const path = this.data.keyword
      ? `/pages/poem/list/index?keyword=${encodeURIComponent(this.data.keyword)}&page=${this.data.currentPage}`
      : `/pages/poem/list/index?page=${this.data.currentPage}`

    return {
      title: this.data.keyword
        ? `搜索"${this.data.keyword}"相关的诗词 - 诗词学堂`
        : '诗词列表 - 诗词学堂',
      path: path,
      imageUrl: '/assets/images/shares/share-poem-list.png'
    }
  }
})