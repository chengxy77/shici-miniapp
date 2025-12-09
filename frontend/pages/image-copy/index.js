// pages/image-copy/index.js
const app = getApp();

Page({
  data: {
    // 页面状态
    currentStep: 0, // 0: 初始状态, 1: 上传中, 2: 处理中, 3: 完成
    uploadStatus: 'idle', // idle, uploading, processing, completed, error
    uploadId: null,
    imageUrl: '',
    generatedCopy: '',
    errorMessage: '',

    // 图片信息
    imageLocalPath: '',
    fileSize: 0,
    fileSizeFormatted: '0KB',
    fileType: '',

    // AI识别结果
    aiDescription: null,

    // 匹配诗词
    matchedPoems: [],

    // 请求配置
    uploadConfig: {
      maxFileSize: 0,
      allowedTypes: [],
      supportedFormats: []
    }
  },

  /**
   * 页面加载
   */
  onLoad() {
    console.log('🚀=== 图片文案生成器页面加载 ===');
    console.log('页面加载时间:', new Date().toISOString());
    console.log('当前页面数据:', this.data);

    // 测试网络连接
    this.testNetworkConnection();

    // 获取上传配置
    this.getUploadConfig();
  },

  /**
   * 测试网络连接
   */
  testNetworkConnection() {
    console.log('🌐=== 测试网络连接 ===');

    wx.request({
      url: 'http://127.0.0.1:3000/api/image-copy/health',
      method: 'GET',
      success: (res) => {
        console.log('✅ 网络连接测试成功:', res);
      },
      fail: (error) => {
        console.error('❌ 网络连接测试失败:', error);
        console.error('错误详情:', error.errMsg);

        wx.showModal({
          title: '网络连接失败',
          content: `无法连接到后端服务: ${error.errMsg}\n请检查:\n1. 后端服务是否在127.0.0.1:3000运行\n2. 微信开发者工具是否勾选"不校验合法域名"`,
          showCancel: false
        });
      }
    });
  },

  /**
   * 选择图片
   */
  chooseImage() {
    console.log('chooseImage方法被调用');
    const { uploadConfig } = this.data;
    console.log('当前uploadConfig:', uploadConfig);

    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFiles = res.tempFiles;
        if (tempFiles && tempFiles.length > 0) {
          const file = tempFiles[0];
          this.validateAndUpload(file);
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
   * 验证并上传图片
   */
  validateAndUpload(file) {
    console.log('validateAndUpload方法被调用，文件信息:', file);
    const { uploadConfig } = this.data;
    console.log('当前uploadConfig:', uploadConfig);

    // 验证文件类型
    const fileExt = file.path.split('.').pop().toLowerCase();
    console.log('文件扩展名:', fileExt, '支持的格式:', uploadConfig.supportedFormats);

    if (!uploadConfig.supportedFormats.includes(fileExt)) {
      wx.showToast({
        title: `仅支持${uploadConfig.supportedFormats.join('、')}格式的图片`,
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

    // 验证通过
    this.setData({
      imageLocalPath: file.path,
      fileSize: file.size,
      fileSizeFormatted: this.formatFileSize(file.size),
      fileType: fileExt,
      uploadStatus: 'uploading'
    });

    console.log('开始上传图片到后端AI服务:', file.path);

    // 真正上传到后端AI服务
    this.uploadToBackend(file);
  },

  /**
   * 上传图片到后端AI服务
   */
  async uploadToBackend(file) {
    try {
      console.log('开始上传到后端AI服务');

      this.setData({
        uploadStatus: 'processing',
        currentStep: 1
      });

      const uploadUrl = 'http://127.0.0.1:3000/api/image-copy'; // 后端API地址
      console.log('🚀 开始上传到:', uploadUrl);

      // 使用微信小程序的文件上传API
      wx.uploadFile({
        url: uploadUrl,
        filePath: file.path,
        name: 'image',
        formData: {
          'userId': '1' // 临时用户ID，实际应该从登录状态获取
        },
        timeout: 120000, // 2分钟超时（增加AI处理时间）
        success: (res) => {
          console.log('🔴=== 前端上传响应调试 ===');
          console.log('完整响应:', res);
          console.log('响应数据类型:', typeof res.data);
          console.log('响应原始数据:', res.data);

          const data = JSON.parse(res.data);
          console.log('解析后的数据:', data);
          console.log('响应状态码:', data.code);
          console.log('响应消息:', data.message);

          if (data.code === 200) {
            // 详细检查uploadId的获取
            console.log('📋=== UploadId调试信息 ===');
            console.log('data.data:', data.data);
            console.log('data.upload_id:', data.upload_id);
            console.log('data.data.upload_id:', data.data?.upload_id);

            const uploadId = data.data?.upload_id || data.upload_id;
            console.log('✅ 最终获取的uploadId:', uploadId);
            console.log('uploadId类型:', typeof uploadId);
            console.log('完整上传响应:', data);
            console.log('开始轮询，当前时间:', new Date().toISOString());

            // 保存uploadId到页面数据中
            this.setData({
              uploadId: uploadId
            });

            // 开始轮询处理结果
            this.pollProcessingResult(uploadId);
          } else {
            console.error('❌ 后端上传失败:', data.message);
            this.setData({
              uploadStatus: 'error',
              errorMessage: data.message || '上传失败'
            });
          }
        },
        fail: (error) => {
          console.error('文件上传失败:', error);
          this.setData({
            uploadStatus: 'error',
            errorMessage: '网络错误，请重试'
          });
        }
      });

    } catch (error) {
      console.error('上传处理异常:', error);
      this.setData({
        uploadStatus: 'error',
        errorMessage: '上传异常，请重试'
      });
    }
  },

  /**
   * 轮询后端处理结果
   */
  async pollProcessingResult(uploadId) {
    console.log('🔄=== 开始轮询AI处理结果 ===');
    console.log('接收到的uploadId:', uploadId);
    console.log('uploadId类型:', typeof uploadId);
    console.log('uploadId是否为空:', !uploadId);
    console.log('轮询开始时间:', new Date().toISOString());

    if (!uploadId) {
      console.error('❌ uploadId为空，无法开始轮询');
      this.setData({
        uploadStatus: 'error',
        errorMessage: '上传ID获取失败，请重新上传'
      });
      return;
    }

    let attempts = 0;
    const maxAttempts = 20; // 最多轮询20次（约2分钟）

    const poll = () => {
      attempts++;
      console.log(`\n--- 第${attempts}次轮询 (${attempts >= maxAttempts ? '最后一次' : '继续中'}) ---`);
      console.log('轮询时间:', new Date().toISOString());

      if (attempts >= maxAttempts) {
        console.log('❌ 轮询超时，达到最大尝试次数');
        this.setData({
          uploadStatus: 'error',
          errorMessage: 'AI处理超时，请重试'
        });
        return;
      }

      const pollUrl = `http://127.0.0.1:3000/api/image-copy/${uploadId}`;
      console.log('📡 发送轮询请求...');
      console.log('请求URL:', pollUrl);
      console.log('请求时间:', new Date().toISOString());

      wx.request({
        url: pollUrl,
        method: 'GET',
        header: {
          'Content-Type': 'application/json'
        },
        timeout: 15000, // 15秒超时（给后端更多处理时间）
        success: (res) => {
          console.log('📡=== 轮询响应调试 ===');
          console.log('statusCode:', res.statusCode);
          console.log('data类型:', typeof res.data);
          console.log('完整响应:', res.data);

          if (res.data && res.data.code === 200) {
            const result = res.data.data;
            console.log('✅ API响应格式正确');
            console.log('处理状态:', result.status);
            console.log('数据完整性:');
            console.log('- upload_id:', result.upload_id);
            console.log('- status:', result.status);
            console.log('- image_url存在:', !!result.image_url);
            console.log('- ai_description存在:', !!result.ai_description);
            console.log('- match_result存在:', !!result.match_result);
            console.log('- match_result长度:', result.match_result ? result.match_result.length : 0);
            console.log('- generated_copy存在:', !!result.generated_copy);

            if (result.status === 2) { // 处理成功
              console.log('🎉 AI处理成功！准备更新页面状态...');
              console.log('准备设置的数据:');
              console.log('- currentStep: 2');
              console.log('- uploadStatus: completed');
              console.log('- aiDescription:', !!result.ai_description ? '有内容' : '空');
              console.log('- matchedPoems:', result.match_result ? result.match_result.length : 0);
              console.log('- imageUrl:', result.image_url);
              console.log('- generatedCopy:', result.generated_copy ? '有内容' : '空');

              this.setData({
                currentStep: 3,
                uploadStatus: 'completed',
                aiDescription: result.ai_description,
                matchedPoems: result.match_result || [],
                imageUrl: result.image_url,
                generatedCopy: result.generated_copy || ''
              });

              console.log('✅ 页面状态更新完成');

            } else if (result.status === 3) { // 处理失败
              console.log('❌ AI处理失败:', result.error_message);
              this.setData({
                uploadStatus: 'error',
                errorMessage: result.error_message || 'AI处理失败'
              });

            } else if (result.status === 1) { // 仍在处理中
              console.log(`⏳ AI仍在处理中 (status=${result.status})，等待第${attempts + 1}次轮询...`);
              setTimeout(poll, 2000); // 2秒后再次轮询
            } else {
              console.warn('未知的处理状态:', result.status);
              this.setData({
                uploadStatus: 'error',
                errorMessage: `未知状态: ${result.status}`
              });
              return;
            }
          } else {
            console.log('❌ API响应格式错误:', res.data);
            this.setData({
              uploadStatus: 'error',
              errorMessage: res.data ? res.data.message || '获取结果失败' : '服务器响应错误'
            });
          }
        },
        fail: (error) => {
          console.error('❌=== 轮询请求失败 ===');
          console.error('错误详情:', error);
          console.error('error.errMsg:', error.errMsg);

          // 检查是否超过最大重试次数
          if (attempts >= maxAttempts) {
            console.error('❌ 轮询失败次数过多，停止轮询');
            this.setData({
              uploadStatus: 'error',
              errorMessage: '网络连接不稳定，请重试'
            });
            return;
          }

          // 如果是网络错误，增加间隔
          const delay = attempts < 5 ? 2000 : 5000;
          console.log(`将在${delay/1000}秒后进行第${attempts + 1}次轮询...`);
          setTimeout(poll, delay);
        }
      });
    };

    // 开始第一次轮询
    console.log('准备开始第一次轮询，延迟2秒...');
    setTimeout(poll, 2000); // 2秒后开始第一次轮询
  },

  /**
   * 模拟文案生成
   */
  generateCopy() {
    console.log('🎯=== generateCopy方法被调用 ===');
    const { matchedPoems, aiDescription } = this.data;
    console.log('当前页面数据状态:');
    console.log('- matchedPoems:', matchedPoems);
    console.log('- matchedPoems类型:', typeof matchedPoems);
    console.log('- matchedPoems长度:', matchedPoems ? matchedPoems.length : 'null/undefined');
    console.log('- aiDescription:', aiDescription);

    if (!matchedPoems || matchedPoems.length === 0) {
      console.log('❌ 未找到匹配的诗词');
      this.setData({
        uploadStatus: 'error',
        errorMessage: '未找到匹配的诗词'
      });
      return;
    }

    // 选择最佳匹配的诗词
    const bestMatch = matchedPoems[0];
    console.log('最佳匹配诗词:', bestMatch);
    console.log('- 标题:', bestMatch.title);
    console.log('- 作者:', bestMatch.author_name || bestMatch.author || '未知');
    console.log('- 内容长度:', bestMatch.content ? bestMatch.content.length : 0);

    const poemLines = bestMatch.content.split(/[，。]/).filter(line => line.trim());
    const bestLine = poemLines[Math.floor(poemLines.length / 2)];
    console.log('选择的最佳诗句:', bestLine);

    const generatedCopy = `与其说'生活有些累'，不如借用${bestMatch.author_name || bestMatch.title}的这句"${bestLine}"。在这个${aiDescription.scene}的${aiDescription.mood}中，每个人都有自己的故事，每个转角都可能遇到意想不到的风景。`;
    console.log('生成的文案:', generatedCopy);

    console.log('准备更新页面状态...');
    this.setData({
      uploadStatus: 'completed',
      currentStep: 4,
      generatedCopy
    });

    console.log('✅ generateCopy完成');
  },

  /**
   * 重新选择图片
   */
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

  /**
   * 重置图片选择（用于错误状态）
   */
  resetImage() {
    this.reselectImage();
  },

  /**
   * 获取处理结果
   */
  getUploadResult() {
    const { uploadId } = this.data;

    if (!uploadId) {
      wx.showToast({
        title: '请先上传图片',
        icon: 'none'
      });
      return;
    }

    // 模拟异步处理
    wx.showLoading({
      title: '获取处理结果中...'
    });

    setTimeout(() => {
      wx.hideLoading();

      // 生成文案
      this.generateCopy();
    }, 2000);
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
   * 分享功能
   */
  onShareAppMessage() {
    const { generatedCopy } = this.data;

    return {
      title: '图片文案生成器',
      path: '/pages/image-copy/index',
      imageUrl: '/assets/images/share-banner.jpg'
    };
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
  },

  /**
   * 获取上传配置
   */
  getUploadConfig() {
    // 模拟API调用，实际应该从后端获取
    const config = {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedTypes: ['image/jpeg', 'image/jpg', 'image/png'],
      supportedFormats: ['jpg', 'jpeg', 'png'],
      supportedFormatsStr: 'jpg、jpeg、png',
      maxFileSizeMB: '5.0'
    };

    this.setData({
      uploadConfig: config
    });
  }
});