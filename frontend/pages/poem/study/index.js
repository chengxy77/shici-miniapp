Page({
  data: {
    poem: null,
    studyMode: 'reading', // reading, reciting, testing
    progress: 0,
    loading: true
  },

  onLoad: function (options) {
    const poemId = options.id || '1'
    this.loadPoem(poemId)
  },

  loadPoem: function (poemId) {
    // 模拟加载诗词数据
    setTimeout(() => {
      this.setData({
        poem: {
          id: poemId,
          title: '静夜思',
          author: '李白',
          dynasty: '唐',
          content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。',
          translation: '明亮的月光洒在床前的窗户纸上，好像地上泛起了一层白霜。我禁不住抬起头来，看那天窗外空中的一轮明月，不由得低头沉思，想起远方的家乡。',
          appreciation: '这首诗写的是在寂静的月夜思念家乡的感受。'
        },
        loading: false
      })
    }, 1000)
  },

  switchMode: function (e) {
    const mode = e.currentTarget.dataset.mode
    this.setData({ studyMode: mode })
  },

  startRecite: function () {
    this.setData({ studyMode: 'reciting' })
  },

  startTest: function () {
    this.setData({ studyMode: 'testing' })
  },

  completeStudy: function () {
    wx.showToast({
      title: '学习完成',
      icon: 'success'
    })

    setTimeout(() => {
      wx.navigateBack()
    }, 1500)
  },

  onBack: function () {
    wx.navigateBack()
  }
})