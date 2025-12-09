// 诗词接龙历史记录页面 - 独立模块
const app = getApp();

Page({
  data: {
    poemHistory: [],
    currentPage: 1,
    pageSize: 10,
    totalPoems: 0,
    loading: false,
    hasMore: true
  },

  onLoad(options) {
    // 获取传递过来的诗句历史数据
    if (options.poems) {
      try {
        const poems = JSON.parse(decodeURIComponent(options.poems));
        this.setData({
          poemHistory: poems,
          totalPoems: poems.length
        });
      } catch (error) {
        console.error('解析诗句历史失败:', error);
        this.loadHistoryFromServer();
      }
    } else {
      this.loadHistoryFromServer();
    }
  },

  // 从服务器加载历史记录
  async loadHistoryFromServer() {
    if (this.data.loading || !this.data.hasMore) {
      return;
    }

    this.setData({ loading: true });

    try {
      const response = await wx.request({
        url: `${app.globalData.baseUrl}/games/poetry-link/history`,
        method: 'GET',
        data: {
          page: this.data.currentPage,
          page_size: this.data.pageSize
        }
      });

      if (response.statusCode === 200) {
        const newPoems = response.data.poems || [];
        const hasMore = newPoems.length >= this.data.pageSize;

        this.setData({
          poemHistory: [...this.data.poemHistory, ...newPoems],
          totalPoems: response.data.total || this.data.poemHistory.length + newPoems.length,
          currentPage: this.data.currentPage + 1,
          hasMore: hasMore,
          loading: false
        });
      }
    } catch (error) {
      console.error('加载历史记录失败:', error);
      this.setData({ loading: false });
      this.showToast('加载失败，请重试', 'error');
    }
  },

  // 查看诗词详情
  viewPoemDetail(e) {
    const poem = e.currentTarget.dataset.poem;
    wx.navigateTo({
      url: `/pages/poem/detail/index?id=${poem.id}`
    });
  },

  // 收藏诗词
  async toggleFavorite(e) {
    const poem = e.currentTarget.dataset.poem;
    const index = e.currentTarget.dataset.index;

    try {
      const response = await wx.request({
        url: `${app.globalData.baseUrl}/user/favorites/toggle`,
        method: 'POST',
        data: {
          poem_id: poem.id
        }
      });

      if (response.statusCode === 200) {
        const poemHistory = [...this.data.poemHistory];
        poemHistory[index].isFavorited = !poemHistory[index].isFavorited;

        this.setData({ poemHistory });

        const message = poemHistory[index].isFavorited ? '已收藏' : '已取消收藏';
        this.showToast(message, 'success');
      }
    } catch (error) {
      console.error('收藏操作失败:', error);
      this.showToast('操作失败，请重试', 'error');
    }
  },

  // 分享诗词
  onSharePoem(e) {
    const poem = e.currentTarget.dataset.poem;
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({
      poemHistory: [],
      currentPage: 1,
      hasMore: true
    });

    this.loadHistoryFromServer().finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 上拉加载更多
  onReachBottom() {
    this.loadHistoryFromServer();
  },

  // 返回上一页
  navigateBack() {
    wx.navigateBack();
  },

  // 显示提示信息
  showToast(message, type = 'none') {
    wx.showToast({
      title: message,
      icon: type === 'success' ? 'success' : type === 'error' ? 'error' : 'none',
      duration: 2000
    });
  },

  // 分享页面
  onShareAppMessage() {
    return {
      title: '我在诗词接龙中的表现',
      path: '/pages/poetry-link/index',
      imageUrl: '/assets/poetry-link/share-image.png'
    };
  }
});