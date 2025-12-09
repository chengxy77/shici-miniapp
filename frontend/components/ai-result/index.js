// components/ai-result/index.js
Component({
  /**
   * 组件属性列表
   */
  properties: {
    // AI识别结果
    aiDescription: {
      type: Object,
      value: null,
      observer: 'onAiDescriptionChange'
    },

    // 匹配的诗词
    matchedPoems: {
      type: Array,
      value: [],
      observer: 'onMatchedPoemsChange'
    },

    // 生成的文案
    generatedCopy: {
      type: String,
      value: '',
      observer: 'onGeneratedCopyChange'
    },

    // 加载状态
    loading: {
      type: Boolean,
      value: false
    },

    // 错误状态
    error: {
      type: Boolean,
      value: false
    },

    // 错误信息
    errorMessage: {
      type: String,
      value: ''
    },

    // 当前步骤
    currentStep: {
      type: Number,
      value: 0
    },

    // 是否显示操作按钮
    showActions: {
      type: Boolean,
      value: true
    },

    // 是否显示AI描述
    showAiDescription: {
      type: Boolean,
      value: true
    },

    // 是否显示匹配诗词
    showMatchedPoems: {
      type: Boolean,
      value: true
    },

    // 是否显示生成的文案
    showGeneratedCopy: {
      type: Boolean,
      value: true
    },

    // 是否可分享
    shareable: {
      type: Boolean,
      value: true
    },

    // 是否可重新生成
    regenerable: {
      type: Boolean,
      value: true
    },

    // 诗词卡片展开状态
    poemExpanded: {
      type: Array,
      value: []
    },

    // 当前选中的诗词索引
    selectedPoemIndex: {
      type: Number,
      value: -1
    },

    // 复制状态
    copySuccess: {
      type: Boolean,
      value: false
    },

    // 点赞状态
    liked: {
      type: Boolean,
      value: false
    },

    // 收藏状态
    favorited: {
      type: Boolean,
      value: false
    }
  },

  /**
   * 组件初始数据
   */
  data: {
    processingSteps: [
      { id: 1, name: '图片上传', completed: false },
      { id: 2, name: 'AI识别', completed: false },
      { id: 3, name: '诗词匹配', completed: false },
      { id: 4, name: '文案生成', completed: false }
    ],

    tagColors: [
      '#1677FF', '#52C41A', '#FAAD14', '#722ED1', '#EB2F96', '#FA8C16'
    ],

    moodColors: {
      '宁静': '#52C41A',
      '欢快': '#FAAD14',
      '忧郁': '#722ED1',
      '温馨': '#EB2F96',
      '壮观': '#1677FF',
      '神秘': '#722ED1'
    },

    lightingColors: {
      '明亮': '#FFD93D',
      '昏暗': '#5D4E6D',
      '柔和': '#FFB8B8',
      '温暖': '#FFA07A',
      '冷艳': '#87CEEB'
    }
  },

  /**
   * 组件方法列表
   */
  methods: {
    /**
     * AI描述变化监听
     */
    onAiDescriptionChange(newDescription) {
      if (newDescription) {
        this.updateStep(2, true);
      }
    },

    /**
     * 匹配诗词变化监听
     */
    onMatchedPoemsChange(newPoems) {
      if (newPoems && newPoems.length > 0) {
        this.updateStep(3, true);
        this.setData({
          selectedPoemIndex: 0 // 默认选中第一首
        });
      }
    },

    /**
     * 生成的文案变化监听
     */
    onGeneratedCopyChange(newCopy) {
      if (newCopy && newCopy.length > 0) {
        this.updateStep(4, true);
        this.setData({
          copySuccess: false
        });
      }
    },

    /**
     * 更新处理步骤
     */
    updateStep(stepId, completed = false) {
      const processingSteps = this.data.processingSteps.map(step => {
        if (step.id <= stepId) {
          return { ...step, completed: true };
        }
        return step;
      });

      this.setData({ processingSteps });
    },

    /**
     * 展开收起诗词详情
     */
    togglePoemDetail(e) {
      const { index } = e.currentTarget.dataset;
      const poemExpanded = [...this.data.poemExpanded];
      const currentIndex = poemExpanded.indexOf(index);

      if (currentIndex > -1) {
        poemExpanded.splice(currentIndex, 1);
      } else {
        poemExpanded.push(index);
      }

      this.setData({ poemExpanded });
    },

    /**
     * 选中诗词
     */
    selectPoem(e) {
      const { index } = e.currentTarget.dataset;
      this.setData({
        selectedPoemIndex: index
      });

      this.triggerEvent('poemselect', {
        poem: this.data.matchedPoems[index],
        index
      });
    },

    /**
     * 复制文案
     */
    async copyToClipboard() {
      const { generatedCopy } = this.data;

      if (!generatedCopy || generatedCopy.trim().length === 0) {
        this.showToast('文案内容为空');
        return;
      }

      try {
        await wx.setClipboardData({
          data: generatedCopy
        });

        this.setData({ copySuccess: true });
        this.showToast('文案已复制到剪贴板');

        // 3秒后重置复制状态
        setTimeout(() => {
          this.setData({ copySuccess: false });
        }, 3000);

        this.triggerEvent('copy', { content: generatedCopy });

      } catch (error) {
        console.error('复制失败:', error);
        this.showToast('复制失败，请手动复制');
      }
    },

    /**
     * 分享功能
     */
    onShare() {
      const { generatedCopy, matchedPoems, selectedPoemIndex } = this.data;

      let shareData = {
        title: '图片文案生成器',
        path: '/pages/image-copy/index',
        imageUrl: '/assets/share-image-copy.jpg'
      };

      if (generatedCopy) {
        shareData.title = generatedCopy.length > 50 ?
          generatedCopy.substring(0, 50) + '...' : generatedCopy;
      } else if (matchedPoems.length > 0 && selectedPoemIndex >= 0) {
        const poem = matchedPoems[selectedPoemIndex];
        shareData.title = `《${poem.title}》-${poem.author}`;
      }

      this.triggerEvent('share', shareData);
      return shareData;
    },

    /**
     * 重新生成文案
     */
    onRegenerate() {
      if (!this.data.regenerable) {
        return;
      }

      this.setData({
        loading: true,
        error: false,
        errorMessage: '',
        currentStep: 3 // 回到文案生成步骤
      });

      this.triggerEvent('regenerate');
    },

    /**
     * 点赞功能
     */
    onLike() {
      this.setData({
        liked: !this.data.liked
      });

      this.triggerEvent('like', {
        liked: !this.data.liked
      });
    },

    /**
     * 收藏功能
     */
    onFavorite() {
      this.setData({
        favorited: !this.data.favorited
      });

      this.triggerEvent('favorite', {
        favorited: !this.data.favorited
      });
    },

    /**
     * 查看诗词详情
     */
    onViewPoemDetail(e) {
      const { index } = e.currentTarget.dataset;
      const poem = this.data.matchedPoems[index];

      this.triggerEvent('viewpoem', {
        poem,
        index
      });
    },

    /**
     * 收藏诗词
     */
    onFavoritePoem(e) {
      const { index } = e.currentTarget.dataset;
      const poem = this.data.matchedPoems[index];

      this.triggerEvent('favoritepoem', {
        poem,
        index
      });
    },

    /**
     * 获取标签颜色
     */
    getTagColor(index) {
      const colors = this.data.tagColors;
      return colors[index % colors.length];
    },

    /**
     * 获取心情标签颜色
     */
    getMoodColor(mood) {
      return this.data.moodColors[mood] || '#86909C';
    },

    /**
     * 获取光线标签颜色
     */
    getLightingColor(lighting) {
      return this.data.lightingColors[lighting] || '#86909C';
    },

    /**
     * 格式化相似度
     */
    formatSimilarity(similarity) {
      if (typeof similarity === 'number') {
        return (similarity * 100).toFixed(1);
      }
      return '0.0';
    },

    /**
     * 截断文本
     */
    truncateText(text, maxLength = 100) {
      if (!text || text.length <= maxLength) {
        return text;
      }
      return text.substring(0, maxLength) + '...';
    },

    /**
     * 生成诗词标签
     */
    generatePoemTags(poem) {
      const tags = [];

      if (poem.dynasty) {
        tags.push(poem.dynasty);
      }

      if (poem.author) {
        tags.push(poem.author);
      }

      if (poem.difficulty_level) {
        const levelText = ['', '入门', '基础', '进阶', '高级'][poem.difficulty_level] || '';
        if (levelText) {
          tags.push(levelText);
        }
      }

      return tags;
    },

    /**
     * 重试处理
     */
    onRetry() {
      this.setData({
        loading: true,
        error: false,
        errorMessage: '',
        currentStep: 0
      });

      this.triggerEvent('retry');
    },

    /**
     * 保存图片
     */
    async saveImage() {
      this.triggerEvent('saveimage');
    },

    /**
     * 滚动到指定区域
     */
    scrollToSection(e) {
      const { section } = e.currentTarget.dataset;

      this.triggerEvent('scrollto', { section });
    },

    /**
     * 显示Toast提示
     */
    showToast(title, icon = 'none', duration = 2000) {
      wx.showToast({
        title,
        icon,
        duration
      });
    },

    /**
     * 显示Modal确认
     */
    showModal(title, content, showCancel = true) {
      return new Promise((resolve) => {
        wx.showModal({
          title,
          content,
          showCancel,
          success: resolve
        });
      });
    },

    /**
     * 公共方法 - 重置组件状态
     */
    reset() {
      this.setData({
        aiDescription: null,
        matchedPoems: [],
        generatedCopy: '',
        loading: false,
        error: false,
        errorMessage: '',
        currentStep: 0,
        selectedPoemIndex: -1,
        poemExpanded: [],
        copySuccess: false,
        liked: false,
        favorited: false,
        processingSteps: [
          { id: 1, name: '图片上传', completed: false },
          { id: 2, name: 'AI识别', completed: false },
          { id: 3, name: '诗词匹配', completed: false },
          { id: 4, name: '文案生成', completed: false }
        ]
      });
    },

    /**
     * 公共方法 - 更新AI描述
     */
    updateAiDescription(description) {
      this.setData({
        aiDescription: description,
        currentStep: 2
      });
    },

    /**
     * 公共方法 - 更新匹配诗词
     */
    updateMatchedPoems(poems) {
      this.setData({
        matchedPoems: poems,
        currentStep: 3,
        selectedPoemIndex: poems.length > 0 ? 0 : -1
      });
    },

    /**
     * 公共方法 - 更新生成文案
     */
    updateGeneratedCopy(copy) {
      this.setData({
        generatedCopy: copy,
        currentStep: 4,
        copySuccess: false
      });
    },

    /**
     * 公共方法 - 设置加载状态
     */
    setLoading(loading) {
      this.setData({ loading });
    },

    /**
     * 公共方法 - 设置错误状态
     */
    setError(error, message) {
      this.setData({
        error: error,
        errorMessage: message,
        loading: false
      });
    },

    /**
     * 公共方法 - 获取当前选中的诗词
     */
    getSelectedPoem() {
      const { matchedPoems, selectedPoemIndex } = this.data;

      if (selectedPoemIndex >= 0 && selectedPoemIndex < matchedPoems.length) {
        return matchedPoems[selectedPoemIndex];
      }

      return null;
    },

    /**
     * 公共方法 - 获取所有数据
     */
    getAllData() {
      return {
        aiDescription: this.data.aiDescription,
        matchedPoems: this.data.matchedPoems,
        generatedCopy: this.data.generatedCopy,
        selectedPoem: this.getSelectedPoem()
      };
    }
  },

  /**
   * 组件生命周期 - 在组件实例进入页面节点树时执行
   */
  lifetimes: {
    attached() {
      console.log('AI识别结果组件已挂载');

      // 初始化处理步骤
      this.setData({
        processingSteps: [
          { id: 1, name: '图片上传', completed: this.data.currentStep >= 1 },
          { id: 2, name: 'AI识别', completed: this.data.currentStep >= 2 },
          { id: 3, name: '诗词匹配', completed: this.data.currentStep >= 3 },
          { id: 4, name: '文案生成', completed: this.data.currentStep >= 4 }
        ]
      });
    },

    detached() {
      console.log('AI识别结果组件已卸载');
    }
  },

  /**
   * 组件生命周期 - 在组件实例进入页面节点树时执行
   */
  pageLifetimes: {
    show() {
      // 页面被展示
    },

    hide() {
      // 页面被隐藏
    }
  }
});