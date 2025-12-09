// 清洁版图片文案生成器页面
const app = getApp();

Page({
  data: {
    currentStep: 0,
    uploadStatus: 'idle',
    imageLocalPath: '',
    fileSize: 0,
    fileSizeFormatted: '0KB',
    fileType: '',
    aiDescription: null,
    matchedPoems: [],
    generatedCopy: '',
    errorMessage: '',
    uploadConfig: {
      maxFileSize: 0,
      allowedTypes: [],
      supportedFormats: [],
      supportedFormatsStr: '',
      maxFileSizeMB: '0'
    }
  },

  onLoad() {
    console.log('图片文案生成器页面加载');
    this.getUploadConfig();
  },

  // 获取上传配置
  getUploadConfig() {
    const config = {
      maxFileSize: 5 * 1024 * 1024,
      allowedTypes: ['image/jpeg', 'image/jpg', 'image/png'],
      supportedFormats: ['jpg', 'jpeg', 'png'],
      supportedFormatsStr: 'jpg、jpeg、png',
      maxFileSizeMB: '5.0'
    };
    this.setData({
      uploadConfig: config
    });
  },

  // 选择图片
  chooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFiles = res.tempFiles;
        if (tempFiles && tempFiles.length > 0) {
          const file = tempFiles[0];
          this.processFile(file);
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

  // 处理文件
  processFile(file) {
    // 模拟文件验证
    this.setData({
      imageLocalPath: file.path,
      fileSize: file.size,
      fileSizeFormatted: this.formatFileSize(file.size),
      fileType: file.path.split('.').pop().toLowerCase(),
      uploadStatus: 'uploading'
    });

    // 模拟上传成功后处理
    setTimeout(() => {
      this.setData({
        currentStep: 2,
        uploadStatus: 'processing',
        aiDescription: {
          content: '黄昏时分的街道，灯光昏黄，行人稀少，氛围略显落寞',
          mood: '宁静',
          lighting: '柔和',
          colors: '温暖',
          scene: '街道',
          elements: ['路灯', '行人', '建筑'],
          time_of_day: '黄昏',
          weather: '晴朗'
        }
      });
    }, 1500);
  },

  // 生成文案
  generateCopy() {
    const { aiDescription, matchedPoems } = this.data;

    if (!matchedPoems || matchedPoems.length === 0) {
      this.setData({
        uploadStatus: 'error',
        errorMessage: '未找到匹配的诗词'
      });
      return;
    }

    const bestMatch = matchedPoems[0];
    const generatedCopy = `与其说生活有些累，不如借用${bestMatch.author}的这句"${bestMatch.content.split(/[，。]/)[1] || bestMatch.content}"。在这个${aiDescription.scene}的${aiDescription.mood}中，每个人都有自己的故事，每个转角都可能遇到意想不到的风景。`;

    this.setData({
      currentStep: 3,
      uploadStatus: 'completed',
      generatedCopy
    });
  },

  // 复制文案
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

  // 重新选择图片
  reselectImage() {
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

  // 格式化文件大小
  formatFileSize(bytes) {
    if (bytes === 0) return '0B';
    if (bytes < 1024) return bytes + 'B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + 'KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / 1024 / 1024).toFixed(2) + 'MB';
    return (bytes / 1024 / 1024 / 1024).toFixed(2) + 'GB';
  }
});