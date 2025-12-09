// components/image-uploader/index.js
Component({
  /**
   * 组件属性列表
   */
  properties: {
    // 最大文件大小（字节）
    maxSize: {
      type: Number,
      value: 5 * 1024 * 1024 // 5MB
    },

    // 支持的文件类型
    acceptTypes: {
      type: Array,
      value: ['jpg', 'jpeg', 'png']
    },

    // 当前状态
    status: {
      type: String,
      value: 'idle' // idle | uploading | success | error
    },

    // 已选择的文件
    file: {
      type: Object,
      value: null,
      observer: 'onFileChange'
    },

    // 是否禁用
    disabled: {
      type: Boolean,
      value: false
    },

    // 上传进度
    progress: {
      type: Number,
      value: 0
    },

    // 错误信息
    errorMessage: {
      type: String,
      value: ''
    },

    // 是否显示预览
    showPreview: {
      type: Boolean,
      value: true
    },

    // 是否支持拖拽
    allowDrag: {
      type: Boolean,
      value: true
    },

    // 拖拽状态
    isDragging: {
      type: Boolean,
      value: false
    }
  },

  /**
   * 组件初始数据
   */
  data: {
    imageLocalPath: '',
    fileSize: 0,
    fileSizeFormatted: '0KB',
    fileType: '',
    fileName: ''
  },

  /**
   * 组件方法列表
   */
  methods: {
    /**
     * 选择图片
     */
    chooseImage() {
      if (this.data.disabled) {
        return;
      }

      wx.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const tempFiles = res.tempFiles;
          if (tempFiles && tempFiles.length > 0) {
            this.validateAndUpload(tempFiles[0]);
          }
        },
        fail: (error) => {
          console.error('选择图片失败:', error);

          if (error.errMsg.includes('cancel')) {
            return; // 用户取消选择
          }

          this.triggerError('选择图片失败');
        }
      });
    },

    /**
     * 验证并处理文件
     */
    validateAndUpload(file) {
      // 文件验证
      const validationResult = this.validateFile(file);

      if (!validationResult.valid) {
        this.triggerError(validationResult.error);
        return;
      }

      // 更新状态
      this.setData({
        imageLocalPath: file.path,
        fileSize: file.size,
        fileSizeFormatted: this.formatFileSize(file.size),
        fileType: file.type,
        fileName: file.name,
        status: 'selected'
      });

      // 触发文件选择事件
      this.triggerEvent('fileselect', {
        file: file,
        localPath: file.path,
        size: file.size,
        type: file.type
      });
    },

    /**
     * 验证文件
     */
    validateFile(file) {
      // 检查文件类型
      const fileExt = file.name.split('.').pop().toLowerCase();

      if (!this.data.acceptTypes.includes(fileExt)) {
        return {
          valid: false,
          error: `仅支持${this.data.acceptTypes.join('、')}格式的图片`
        };
      }

      // 检查文件大小
      if (file.size > this.data.maxSize) {
        const maxSizeMB = Math.round(this.data.maxSize / 1024 / 1024);
        return {
          valid: false,
          error: `图片大小不能超过${maxSizeMB}MB`
        };
      }

      return { valid: true };
    },

    /**
     * 重新选择图片
     */
    reselect() {
      this.setData({
        imageLocalPath: '',
        fileSize: 0,
        fileSizeFormatted: '0KB',
        fileType: '',
        fileName: '',
        status: 'idle',
        errorMessage: '',
        progress: 0
      });

      this.chooseImage();
    },

    /**
     * 删除图片
     */
    removeImage() {
      this.setData({
        imageLocalPath: '',
        fileSize: 0,
        fileSizeFormatted: '0KB',
        fileType: '',
        fileName: '',
        status: 'idle',
        errorMessage: '',
        progress: 0
      });

      this.triggerEvent('fileremove', {});
    },

    /**
     * 预览图片
     */
    previewImage() {
      if (!this.data.imageLocalPath) {
        return;
      }

      wx.previewImage({
        urls: [this.data.imageLocalPath],
        current: this.data.imageLocalPath,
        fail: (error) => {
          console.error('预览图片失败:', error);
          this.triggerError('预览图片失败');
        }
      });
    },

    /**
     * 文件变化监听
     */
    onFileChange(newFile) {
      if (newFile) {
        this.validateAndUpload(newFile);
      } else {
        this.removeImage();
      }
    },

    /**
     * 拖拽开始
     */
    onDragStart() {
      if (!this.data.allowDrag || this.data.disabled) {
        return;
      }

      this.setData({ isDragging: true });
    },

    /**
     * 拖拽结束
     */
    onDragEnd() {
      this.setData({ isDragging: false });
    },

    /**
     * 拖拽进入
     */
    onDragOver() {
      if (!this.data.allowDrag || this.data.disabled) {
        return;
      }

      this.setData({ isDragging: true });
    },

    /**
     * 拖拽离开
     */
    onDragLeave() {
      this.setData({ isDragging: false });
    },

    /**
     * 文件放置（小程序中通过其他方式实现）
     */
    onDrop(e) {
      // 小程序中的拖拽实现需要特殊处理
      // 这里只是占位，实际实现可能需要使用其他方法
      console.log('文件放置:', e);
    },

    /**
     * 触发错误事件
     */
    triggerError(message) {
      this.setData({
        status: 'error',
        errorMessage: message
      });

      this.triggerEvent('error', { message });
    },

    /**
     * 触发成功事件
     */
    triggerSuccess(data = {}) {
      this.setData({
        status: 'success',
        errorMessage: '',
        progress: 100
      });

      this.triggerEvent('success', data);
    },

    /**
     * 触发进度事件
     */
    triggerProgress(progress) {
      this.setData({ progress });

      this.triggerEvent('progress', { progress });
    },

    /**
     * 格式化文件大小
     */
    formatFileSize(bytes) {
      if (bytes === 0) {
        return '0B';
      }

      const k = 1024;
      const sizes = ['B', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));

      return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + sizes[i];
    },

    /**
     * 获取文件扩展名
     */
    getFileExtension(fileName) {
      const lastDot = fileName.lastIndexOf('.');
      if (lastDot > -1) {
        return fileName.substring(lastDot + 1).toLowerCase();
      }
      return '';
    },

    /**
     * 长按图片
     */
    onLongPress() {
      if (!this.data.imageLocalPath) {
        return;
      }

      wx.showActionSheet({
        itemList: ['预览图片', '保存图片', '删除图片'],
        success: (res) => {
          switch (res.tapIndex) {
            case 0:
              this.previewImage();
              break;
            case 1:
              this.saveImage();
              break;
            case 2:
              this.removeImage();
              break;
          }
        }
      });
    },

    /**
     * 保存图片
     */
    saveImage() {
      if (!this.data.imageLocalPath) {
        return;
      }

      wx.saveImageToPhotosAlbum({
        filePath: this.data.imageLocalPath,
        success: () => {
          wx.showToast({
            title: '图片已保存',
            icon: 'success'
          });
        },
        fail: (error) => {
          console.error('保存图片失败:', error);

          if (error.errMsg.includes('deny')) {
            wx.showModal({
              title: '权限提示',
              content: '需要授权保存图片到相册，请在设置中开启权限',
              showCancel: false
            });
          } else {
            wx.showToast({
              title: '保存失败',
              icon: 'none'
            });
          }
        }
      });
    },

    /**
     * 触发事件 - 阻止冒泡
     */
    stopPropagation() {
      // 阻止事件冒泡
      return false;
    },

    /**
     * 公共方法 - 重置组件状态
     */
    reset() {
      this.setData({
        imageLocalPath: '',
        fileSize: 0,
        fileSizeFormatted: '0KB',
        fileType: '',
        fileName: '',
        status: 'idle',
        errorMessage: '',
        progress: 0,
        isDragging: false
      });
    },

    /**
     * 公共方法 - 设置上传状态
     */
    setUploadStatus(status, options = {}) {
      const updateData = { status };

      if (options.progress !== undefined) {
        updateData.progress = options.progress;
      }

      if (options.errorMessage) {
        updateData.errorMessage = options.errorMessage;
      }

      this.setData(updateData);
    },

    /**
     * 公共方法 - 获取当前文件信息
     */
    getFileInfo() {
      return {
        localPath: this.data.imageLocalPath,
        size: this.data.fileSize,
        sizeFormatted: this.data.fileSizeFormatted,
        type: this.data.fileType,
        name: this.data.fileName,
        status: this.data.status
      };
    },

    /**
     * 公共方法 - 检查是否有选中的文件
     */
    hasFile() {
      return !!this.data.imageLocalPath;
    },

    /**
     * 公共方法 - 检查是否可以上传
     */
    canUpload() {
      return this.hasFile() && !this.data.disabled && ['idle', 'selected', 'error'].includes(this.data.status);
    }
  },

  /**
   * 组件生命周期 - 在组件实例进入页面节点树时执行
   */
  lifetimes: {
    attached() {
      console.log('图片上传组件已挂载');
    },

    detached() {
      console.log('图片上传组件已卸载');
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