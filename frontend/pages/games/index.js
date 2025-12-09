// 游戏选择主页面
const app = getApp();

Page({
  data: {
    // 用户信息
    userInfo: {},
    userStats: {
      totalGames: 0,
      totalPoints: 0,
      achievements: 0
    },

    // 各游戏统计
    gameStats: {
      poetryLink: {
        highScore: 0,
        playCount: 0
      },
      poetryBattle: {
        winRate: 0,
        totalBattles: 0,
        wins: 0
      },
      poetryFill: {
        accuracy: 0,
        totalQuestions: 0,
        correctAnswers: 0
      },
      poetryDrop: {
        highScore: 0,
        playCount: 0,
        maxCombo: 0
      }
    },

    // 推荐诗词
    recommendations: []
  },

  onLoad() {
    this.initPage();
  },

  onShow() {
    // 每次显示页面时刷新统计数据
    this.loadUserStats();
    this.loadGameStats();
  },

  onShareAppMessage() {
    return {
      title: '诗词游戏乐园 - 趣味学习诗词',
      path: '/pages/games/index',
      imageUrl: '/assets/games/share-image.png'
    };
  },

  // 初始化页面
  initPage() {
    // 获取用户信息
    const userInfo = app.getUserInfo() || {};
    this.setData({ userInfo });

    // 加载各类数据
    this.loadUserStats();
    this.loadGameStats();
    this.loadRecommendations();
  },

  // 加载用户统计
  async loadUserStats() {
    try {
      const response = await wx.request({
        url: `${app.globalData.baseUrl}/games/user-stats`,
        method: 'GET',
        data: {
          include_achievements: true
        }
      });

      if (response.statusCode === 200) {
        const stats = response.data;
        this.setData({
          userStats: {
            totalGames: stats.totalGames || 0,
            totalPoints: stats.totalPoints || 0,
            achievements: stats.achievements || 0
          }
        });
      }
    } catch (error) {
      console.error('加载用户统计失败:', error);
      // 使用默认数据
      this.setData({
        userStats: {
          totalGames: 0,
          totalPoints: 0,
          achievements: 0
        }
      });
    }
  },

  // 加载游戏统计
  async loadGameStats() {
    try {
      const response = await wx.request({
        url: `${app.globalData.baseUrl}/games/game-stats`,
        method: 'GET'
      });

      if (response.statusCode === 200) {
        const stats = response.data;
        this.setData({
          gameStats: {
            poetryLink: {
              highScore: (stats.poetryLink && stats.poetryLink.highScore) || 0,
              playCount: (stats.poetryLink && stats.poetryLink.playCount) || 0
            },
            poetryBattle: {
              winRate: (stats.poetryBattle && stats.poetryBattle.winRate) || 0,
              totalBattles: (stats.poetryBattle && stats.poetryBattle.totalBattles) || 0,
              wins: (stats.poetryBattle && stats.poetryBattle.wins) || 0
            },
            poetryFill: {
              accuracy: (stats.poetryFill && stats.poetryFill.accuracy) || 0,
              totalQuestions: (stats.poetryFill && stats.poetryFill.totalQuestions) || 0,
              correctAnswers: (stats.poetryFill && stats.poetryFill.correctAnswers) || 0
            },
            poetryDrop: {
              highScore: (stats.poetryDrop && stats.poetryDrop.highScore) || 0,
              playCount: (stats.poetryDrop && stats.poetryDrop.playCount) || 0,
              maxCombo: (stats.poetryDrop && stats.poetryDrop.maxCombo) || 0
            }
          }
        });
      }
    } catch (error) {
      console.error('加载游戏统计失败:', error);
    }
  },

  // 加载推荐诗词
  async loadRecommendations() {
    try {
      const response = await wx.request({
        url: `${app.globalData.baseUrl}/poems/daily-recommendations`,
        method: 'GET',
        data: {
          limit: 5
        }
      });

      if (response.statusCode === 200 && response.data.length > 0) {
        const poems = response.data.map(poem => ({
          id: poem.id,
          title: poem.title,
          authorName: poem.author_name,
          dynastyName: poem.dynasty_name || '未知',
          coverImage: poem.cover_image
        }));

        this.setData({
          recommendations: poems
        });
      } else {
        // 使用默认推荐诗词
        this.setData({
          recommendations: this.getDefaultRecommendations()
        });
      }
    } catch (error) {
      console.error('加载推荐诗词失败:', error);
      this.setData({
        recommendations: this.getDefaultRecommendations()
      });
    }
  },

  // 获取默认推荐诗词
  getDefaultRecommendations() {
    return [
      {
        id: 1,
        title: '静夜思',
        authorName: '李白',
        dynastyName: '唐',
        coverImage: '/assets/images/jingyesi.jpg'
      },
      {
        id: 2,
        title: '春晓',
        authorName: '孟浩然',
        dynastyName: '唐',
        coverImage: '/assets/images/chunxiao.jpg'
      },
      {
        id: 3,
        title: '登鹳雀楼',
        authorName: '王之涣',
        dynastyName: '唐',
        coverImage: '/assets/images/dengguanelou.jpg'
      },
      {
        id: 4,
        title: '望庐山瀑布',
        authorName: '李白',
        dynastyName: '唐',
        coverImage: '/assets/images/wanglushan.jpg'
      },
      {
        id: 5,
        title: '枫桥夜泊',
        authorName: '张继',
        dynastyName: '唐',
        coverImage: '/assets/images/fengqiao.jpg'
      }
    ];
  },

  // 导航到游戏
  navigateToGame(e) {
    const gameType = e.currentTarget.dataset.game;

    // 检查用户登录状态
    const userInfo = app.getUserInfo();
    if (!userInfo) {
      this.showLoginModal();
      return;
    }

    // 根据游戏类型导航到对应页面
    const gameRoutes = {
      'poetry-link': '/pages/game/chain/index',
      'poetry-battle': '/pages/game/match/index',
      'poetry-fill': '/pages/game/fill/index',
      'poetry-drop': '/pages/game/drop/index'
    };

    const route = gameRoutes[gameType];
    if (route) {
      wx.navigateTo({
        url: route,
        success: () => {
          // 记录游戏访问
          this.recordGameAccess(gameType);
        },
        fail: (error) => {
          console.error('导航失败:', error);
          this.showToast('页面跳转失败', 'error');
        }
      });
    } else {
      this.showToast('游戏页面不存在', 'error');
    }
  },

  // 记录游戏访问
  async recordGameAccess(gameType) {
    try {
      const userInfo = app.getUserInfo();
      const requestData = {
        game_type: gameType
      };

      // 如果有用户信息，添加用户ID
      if (userInfo && userInfo.id) {
        requestData.user_id = userInfo.id;
      }

      await wx.request({
        url: `${app.globalData.baseUrl}/games/record-access`,
        method: 'POST',
        data: requestData
      });
    } catch (error) {
      console.error('记录游戏访问失败:', error);
    }
  },

  // 导航到图片文案生成器
  navigateToImageCopy() {
    wx.navigateTo({
      url: '/pages/image-copy/index',
      success: () => {
        console.log('跳转到图片文案生成器成功');
      },
      fail: (error) => {
        console.error('跳转到图片文案生成器失败:', error);
        this.showToast('页面跳转失败', 'error');
      }
    });
  },

  // 导航到诗词详情
  navigateToPoem(e) {
    const poemId = e.currentTarget.dataset.id;

    wx.navigateTo({
      url: `/pages/poem/detail/index?id=${poemId}`,
      fail: (error) => {
        console.error('导航失败:', error);
        this.showToast('页面跳转失败', 'error');
      }
    });
  },

  // 显示登录提示
  showLoginModal() {
    wx.showModal({
      title: '提示',
      content: '请先登录后再进行游戏',
      showCancel: false,
      confirmText: '去登录',
      success: (res) => {
        if (res.confirm) {
          wx.navigateTo({
            url: '/pages/common/login'
          });
        }
      }
    });
  },

  // 显示提示信息
  showToast(message, type = 'none') {
    wx.showToast({
      title: message,
      icon: type === 'success' ? 'success' : type === 'error' ? 'error' : 'none',
      duration: 2000
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    Promise.all([
      this.loadUserStats(),
      this.loadGameStats(),
      this.loadRecommendations()
    ]).finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 页面分享
  onShareTimeline() {
    return {
      title: '诗词游戏乐园 - 趣味学习诗词',
      query: '',
      imageUrl: '/assets/games/share-image.png'
    };
  }
});