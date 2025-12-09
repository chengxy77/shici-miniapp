// 简化版图片文案生成器 - 用于测试基本功能
const app = getApp();

Page({
  data: {
    // 页面状态
    currentStep: 0,
    uploadStatus: 'idle',
    imageLocalPath: '',
    fileSize: 0,
    fileSizeFormatted: '0KB',

    // AI识别结果（模拟数据）
    aiDescription: {
      content: '黄昏时分的街道，灯光昏黄，行人稀少，氛围略显落寞',
      mood: '宁静',
      lighting: '柔和',
      colors: '温暖',
      scene: '街道'
    },

    // 匹配诗词（模拟数据）
    matchedPoems: [
      {
        id: 1,
        title: '静夜思',
        author: '李白',
        content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。',
        dynasty: '唐',
        similarityFormatted: '95.0%'
      }
    ],

    // 生成的文案
    generatedCopy: '',

    // 上传配置
    uploadConfig: {
      maxFileSize: 5 * 1024 * 1024,
      allowedTypes: ['image/jpeg', 'image/jpg', 'image/png'],
      supportedFormatsStr: 'jpg、jpeg、png',
      maxFileSizeMB: '5.0'
    }
  },

  onLoad() {
    console.log('简化版图片文案生成器页面加载');
  },

  /**
   * 选择图片
   */
  chooseImage() {
    console.log('选择图片');

    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFiles = res.tempFiles;
        if (tempFiles && tempFiles.length > 0) {
          const file = tempFiles[0];
          this.processUpload(file);
        }
      },
      fail: (error) => {
        console.error('选择图片失败:', error);
        wx.showToast({
          title: '选择失败',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  /**
   * 处理上传
   */
  processUpload(file) {
    console.log('处理上传:', file);

    // 验证文件类型
    const fileExt = file.path.split('.').pop().toLowerCase();
    const { uploadConfig } = this.data;

    if (!uploadConfig.allowedTypes.includes(fileExt)) {
      wx.showToast({
        title: `仅支持${uploadConfig.supportedFormatsStr}格式的图片`,
        icon: 'none',
        duration: 2000
      });
      return;
    }

    // 验证文件大小
    if (file.size > uploadConfig.maxFileSize) {
      const maxSizeMB = Math.round(uploadConfig.maxFileSize / 1024 / 1024);
      wx.showToast({
        title: `图片大小不能超过${maxSizeMB}MB`,
        icon: 'none',
        duration: 2000
      });
      return;
    }

    // 验证通过，设置数据
    this.setData({
      imageLocalPath: file.path,
      fileSize: file.size,
      fileSizeFormatted: this.formatFileSize(file.size),
      fileType: fileExt,
      uploadStatus: 'uploading'
    });

    // 模拟上传成功
    setTimeout(() => {
      this.processAI();
    }, 1500);
  },

  /**
   * 处理AI识别
   */
  processAI() {
    console.log('开始AI识别');

    this.setData({
      currentStep: 2,
      uploadStatus: 'processing'
    });

    // 模拟AI识别成功
    setTimeout(() => {
      this.generateCopy();
    }, 3000);
  },

  /**
   * 生成文案
   */
  generateCopy() {
    console.log('生成文案');

    const { aiDescription, matchedPoems } = this.data;

    if (!matchedPoems || matchedPoems.length === 0) {
      this.setData({
        uploadStatus: 'error',
        errorMessage: '未找到匹配的诗词'
      });
      return;
    }

    const bestMatch = matchedPoems[0];
    const generatedCopy = `与其说'生活有些累'，不如借用${bestMatch.author}的这句"床前明月光"。在这个${aiDescription.scene}的${aiDescription.mood}中，每个人都有自己的故事，每个转角都可能遇到意想不到的风景。`;

    this.setData({
      currentStep: 3,
      uploadStatus: 'completed',
      generatedCopy
    });

    wx.showToast({
      title: '文案生成成功',
      icon: 'success',
      duration: 2000
    });
  },

  /**
   * 复制文案
   */
  copyToClipboard() {
    const { generatedCopy } = this.data;

    if (!generatedCopy) {
      wx.showToast({
        title: '文案内容为空',
        icon: 'none'
      });
      return;
    }

    wx.setClipboardData({
      data: generatedCopy
    });

    wx.showToast({
      title: '文案已复制',
      icon: 'success',
      duration: 2000
    });
  },

  /**
   * 重新选择图片
   */
  reselectImage() {
    console.log('重新选择图片');

    this.setData({
      currentStep: 0,
      uploadStatus: 'idle',
      imageLocalPath: '',
      fileSize: 0,
      fileSizeFormatted: '0KB',
      fileType: '',
      aiDescription: null,
      matchedPoems: [],
      generatedCopy: '',
      errorMessage: ''
    });
  },

  /**
   * 格式化文件大小
   */
  formatFileSize(bytes) {
    if (bytes === 0) return '0B';

    if (bytes < 1024) {
      return bytes + 'B';
    } else if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(2) + 'KB';
    } else if (bytes < 1024 * 1024 * 1024) {
      return (bytes / 1024 / 1024).toFixed(2) + 'MB';
    } else {
      return (bytes / 1024 / 1024 / 1024).toFixed(2) + 'GB';
    }
  }
});