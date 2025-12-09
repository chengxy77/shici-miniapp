// 简化版本的诗词详情页面
// 专注于修复API模块加载问题

Page({
  data: {
    poem: null,
    loading: true
  },

  onLoad: function (options) {
    const id = options.id
    console.log('📱 诗词详情页加载，ID:', id)
    this.loadPoemDetail(id)
  },

  loadPoemDetail: function (id) {
    console.log('🔧 开始加载诗词详情，ID:', id)
    this.setData({ loading: true })

    // 获取应用实例
    const app = getApp()
    const baseUrl = (app && app.globalData && app.globalData.baseUrl) || 'http://localhost:3000/api'

    // 构建完整的URL
    const fullUrl = `${baseUrl}/poems/${id}`

    console.log('🌐 请求URL:', fullUrl)

    wx.request({
      url: fullUrl,
      method: 'GET',
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        console.log('✅ API响应:', res)

        if (res.statusCode === 200) {
          const data = res.data
          if (data.success) {
            this.setData({
              poem: data.data,
              loading: false
            })
            console.log('✅ 诗词详情加载成功')
          } else {
            console.error('❌ API返回失败:', data.message)
            this.loadMockData(id)
          }
        } else {
          console.error('❌ HTTP错误:', res.statusCode)
          this.loadMockData(id)
        }
      },
      fail: (err) => {
        console.error('❌ 网络请求失败:', err)
        this.loadMockData(id)
      }
    })
  },

  // 加载模拟数据作为备用
  loadMockData: function (id) {
    console.log('📦 加载模拟数据，ID:', id)

    const mockPoems = {
      1: {
        id: 1,
        title: '静夜思',
        author_name: '李白',
        dynasty_name: '唐',
        content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。',
        translation: '明亮的月光洒在床前的窗户纸上，好像地上泛起了一层白霜。我禁不住抬起头来，看那天窗外空中的一轮明月，不由得低头沉思，想起远方的家乡。',
        appreciation: '这首诗写的是在寂静的月夜思念家乡的感受。诗的前两句，是写诗人在作客他乡的特定环境中一刹那间所产生的错觉。一个独处他乡的人，白天奔波忙碌，倒还能冲淡离愁，然而到了夜深人静的时候，心头就难免泛起阵阵乡愁。',
        difficulty_level: 1,
        views_count: 1520,
        likes_count: 89,
        favorite_count: 0
      },
      2: {
        id: 2,
        title: '春晓',
        author_name: '孟浩然',
        dynasty_name: '唐',
        content: '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。',
        translation: '春日里贪睡不知不觉天已破晓，搅乱我酣眠的是那啁啾的小鸟。昨天夜里风声雨声一直不断，那娇美的春花不知被吹落了多少？',
        appreciation: '这首诗描绘了春天早晨的景象，表达了诗人对春光的喜爱。这首诗是诗人隐居在鹿门山时所作，抓住了春早晨的景色特点，抒发了热爱春天的感情。',
        difficulty_level: 1,
        views_count: 1280,
        likes_count: 76,
        favorite_count: 0
      },
      3: {
        id: 3,
        title: '登鹳雀楼',
        author_name: '王之涣',
        dynasty_name: '唐',
        content: '白日依山尽，黄河入海流。欲穷千里目，更上一层楼。',
        translation: '夕阳依傍着西山慢慢地沉没，滔滔黄河朝着东海汹涌奔流。若想把千里的风光景物看够，那就要登上更高的一层城楼。',
        appreciation: '这首诗写诗人在登高望远中表现出来的不凡的胸襟抱负，反映了盛唐时期人们积极向上的进取精神。',
        difficulty_level: 2,
        views_count: 980,
        likes_count: 65,
        favorite_count: 0
      }
    }

    this.setData({
      poem: mockPoems[parseInt(id)] || mockPoems[1],
      loading: false
    })

    wx.showToast({
      title: '显示模拟数据',
      icon: 'none'
    })
  },

  onBack: function () {
    console.log('🔙 返回上一页')
    wx.navigateBack()
  },

  onShare: function () {
    console.log('📤 分享诗词')
    return {
      title: this.data.poem ? this.data.poem.title : '古诗词学习',
      path: `/pages/poem/detail/index?id=${this.data.poem ? this.data.poem.id : 1}`
    }
  }
})