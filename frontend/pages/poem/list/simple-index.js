// 简化版本的诗词列表页面
// 专注于修复URL格式错误

Page({
  data: {
    poems: [],
    loading: false,
    keyword: ''
  },

  onLoad: function (options) {
    console.log('📱 诗词列表页面加载')
    this.loadPoems()
  },

  loadPoems: function () {
    console.log('🔧 开始加载诗词列表')
    this.setData({ loading: true })

    // 获取应用实例
    const app = getApp()
    const baseUrl = (app && app.globalData && app.globalData.baseUrl) || 'http://localhost:3000/api'

    // 构建完整的URL
    const fullUrl = `${baseUrl}/poems`

    console.log('🌐 请求URL:', fullUrl)

    wx.request({
      url: fullUrl,
      method: 'GET',
      data: {
        page: 1,
        limit: 20
      },
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        console.log('✅ API响应:', res)

        if (res.statusCode === 200) {
          const data = res.data
          if (data.success) {
            this.setData({
              poems: data.data?.poems || data.data || [],
              loading: false
            })
            console.log('✅ 诗词加载成功，数量:', this.data.poems.length)
          } else {
            console.error('❌ API返回失败:', data.message)
            this.loadMockData()
          }
        } else {
          console.error('❌ HTTP错误:', res.statusCode)
          this.loadMockData()
        }
      },
      fail: (err) => {
        console.error('❌ 网络请求失败:', err)
        this.loadMockData()
      }
    })
  },

  // 加载模拟数据作为备用
  loadMockData: function () {
    console.log('📦 加载模拟数据')
    const mockPoems = [
      {
        id: 1,
        title: '静夜思',
        author_name: '李白',
        dynasty_name: '唐',
        content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。'
      },
      {
        id: 2,
        title: '春晓',
        author_name: '孟浩然',
        dynasty_name: '唐',
        content: '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。'
      },
      {
        id: 3,
        title: '登鹳雀楼',
        author_name: '王之涣',
        dynasty_name: '唐',
        content: '白日依山尽，黄河入海流。欲穷千里目，更上一层楼。'
      }
    ]

    this.setData({
      poems: mockPoems,
      loading: false
    })

    wx.showToast({
      title: '显示模拟数据',
      icon: 'none'
    })
  },

  onSearch: function (e) {
    const keyword = e.detail.value
    this.setData({ keyword })
    console.log('🔍 搜索关键词:', keyword)
    // 这里可以添加搜索逻辑
  },

  onPoemTap: function (e) {
    const id = e.currentTarget.dataset.id
    console.log('📖 点击诗词:', id)
    wx.navigateTo({
      url: `/pages/poem/detail/index?id=${id}`
    })
  }
})