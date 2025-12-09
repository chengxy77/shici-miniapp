// components/image-copy-entry/index.js
const app = getApp();

Component({
  /**
   * 组件属性列表
   */
  properties: {
    // 入口类型：'home' 或 'game'
    entryType: {
      type: String,
      value: 'home'
    }
  },

  /**
   * 组件初始数据
   */
  data: {
    entryType: 'home'
  },

  /**
   * 组件方法列表
   */
  methods: {
    /**
     * 组件生命周期 - 组件实例进入页面节点树时执行
     */
    lifetimes: {
      attached() {
        console.log('图片文案生成器入口组件已挂载');
      },
      detached() {
        console.log('图片文案生成器入口组件已卸载');
      }
    },

    /**
     * 组件生命周期 - 组件实例被移动到页面节点树时执行
     */
    pageLifetimes: {
      show() {
        console.log('图片文案生成器入口组件显示');
      },
      hide() {
        console.log('图片文案生成器入口组件隐藏');
      }
    },

    /**
     * 跳转到图片文案生成器页面
     */
    navigateToImageCopy() {
      const url = '/pages/image-copy/index';
      console.log('跳转到图片文案生成器页面:', url);

      wx.navigateTo({
        url: url,
        success: () => {
          console.log('跳转成功');
        },
        fail: (error) => {
          console.error('跳转失败:', error);
          }
      });
    },

    /**
     * 跳转到游戏页面
     */
    navigateToGame() {
      const url = '/pages/game/index';
      console.log('跳转到游戏页面:', url);

      wx.navigateTo({
        url: url,
        success: () => {
          console.log('跳转成功');
        },
        fail: (error) => {
          console.error('跳转失败:', error);
        }
      });
    },

    /**
     * 跳转到诗词页面
     */
    navigateToPoetry() {
      const url = '/pages/poem/index';
      console.log('跳转到诗词页面:', url);

      wx.navigateTo({
        url: url,
        success: () => {
          console.log('跳转成功');
        },
        fail: (error) => {
          console.error('跳转失败:', error);
        }
      });
    },

    /**
     * 跳转到学习页面
     */
    navigateToLearning() {
      const url = '/pages/poem/study/index';
      console.log('跳转到学习页面:', url);

      wx.navigateTo({
        url: url,
        success: () => {
          console.log('跳转成功');
        },
        fail: (error) => {
          console.error('跳转失败:', error);
          }
      });
    },

    /**
     * 跳转到用户页面
     */
    navigateToUser() {
      const url = '/pages/user/profile/index';
      console.log('跳转到用户页面:', url);

      wx.navigateTo({
        url: url,
        success: () => {
          console.log('跳转成功');
        },
        fail: (error) => {
          console.error('跳转失败:', error);
        }
      });
    },

    /**
     * 跳转到家长页面
     */
    navigateToParent() {
      const url = '/pages/parent/dashboard/index';
      console.log('跳转到家长页面:', url);

      wx.navigateTo({
        url: url,
        success: () => {
          console.log('跳转成功');
        },
        fail: (error) => {
          console.error('跳转失败:', error);
        }
      });
    },

    /**
     * 显示提示信息
     */
    showToast(title, icon = 'none', duration = 2000) {
      wx.showToast({
        title: title,
        icon: icon,
        duration: duration
      });
    },

    /**
     * 显示模态对话框
     */
    showModal(title, content, showCancel = true, success) {
      return new Promise((resolve) => {
        wx.showModal({
          title: title,
          content: content,
          showCancel: showCancel,
          success: resolve
        });
      });
    }
  }
});