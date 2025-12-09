/**
 * 统一请求封装工具
 * 符合微信小程序开发规范
 */
class Request {
  constructor() {
    this.baseURL = null
    this.timeout = 10000
    this.retryCount = 3
    this.retryDelay = 1000
  }

  // 获取baseURL，延迟获取App实例
  getBaseURL() {
    if (!this.baseURL) {
      const app = getApp()
      if (app && app.globalData) {
        this.baseURL = app.globalData.baseUrl
      } else {
        this.baseURL = 'http://localhost:3000/api' // 默认值
      }
    }
    return this.baseURL
  }

  /**
   * 统一请求方法
   * @param {string} url 请求地址
   * @param {object} options 请求选项
   * @returns {Promise}
   */
  async request(url, options = {}) {
    const {
      method = 'GET',
      data = null,
      header = {},
      showLoading = true,
      loadingText = '加载中...',
      showError = true,
      retry = this.retryCount
    } = options

    // 获取token
    const token = wx.getStorageSync('token')

    // 设置请求头
    const app = getApp()
    const requestHeader = {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
      'X-Client-Version': (app && app.globalData && app.globalData.version) || '1.0.0',
      'X-Device-Id': this.getDeviceId(),
      'X-Timestamp': Date.now().toString(),
      ...header
    }

    // 完整请求地址
    const fullUrl = url.startsWith('http') ? url : `${this.getBaseURL()}${url}`

    // 显示加载提示
    if (showLoading) {
      wx.showLoading({
        title: loadingText,
        mask: true
      })
    }

    try {
      const result = await this.executeRequest(fullUrl, method, data, requestHeader, retry)

      if (showLoading) {
        wx.hideLoading()
      }

      return result
    } catch (error) {
      if (showLoading) {
        wx.hideLoading()
      }

      if (showError) {
        this.handleError(error)
      }

      throw error
    }
  }

  /**
   * 执行请求
   */
  async executeRequest(url, method, data, header, retryCount) {
    return new Promise((resolve, reject) => {
      wx.request({
        url,
        method,
        data,
        header,
        timeout: this.timeout,
        success: (res) => {
          if (res.statusCode === 200) {
            // 检查业务状态码
            if (res.data.code === 200 || res.data.success) {
              resolve(res.data)
            } else {
              reject(new Error(res.data.message || '请求失败'))
            }
          } else if (res.statusCode === 401) {
            // Token过期，清除登录信息
            this.clearAuth()
            // 跳转到登录页
            wx.navigateTo({
              url: '/pages/common/login/index'
            })
            reject(new Error('登录已过期，请重新登录'))
          } else if (res.statusCode === 403) {
            reject(new Error('权限不足'))
          } else if (res.statusCode === 404) {
            reject(new Error('请求的资源不存在'))
          } else if (res.statusCode >= 500) {
            reject(new Error('服务器内部错误，请稍后重试'))
          } else {
            reject(new Error(res.data.message || `请求失败，状态码：${res.statusCode}`))
          }
        },
        fail: async (error) => {
          if (retryCount > 0 && this.shouldRetry(error)) {
            // 延迟重试
            await this.delay(this.retryDelay)
            try {
              const result = await this.executeRequest(url, method, data, header, retryCount - 1)
              resolve(result)
            } catch (retryError) {
              reject(retryError)
            }
          } else {
            reject(new Error(this.getErrorMessage(error)))
          }
        }
      })
    })
  }

  /**
   * 判断是否应该重试
   */
  shouldRetry(error) {
    return error.errMsg && (
      error.errMsg.includes('timeout') ||
      error.errMsg.includes('fail') ||
      error.errMsg.includes('network')
    )
  }

  /**
   * 获取错误信息
   */
  getErrorMessage(error) {
    if (error.errMsg) {
      if (error.errMsg.includes('timeout')) {
        return '请求超时，请检查网络连接'
      } else if (error.errMsg.includes('fail')) {
        return '网络连接失败，请检查网络设置'
      }
    }
    return error.message || '网络请求失败'
  }

  /**
   * 处理错误
   */
  handleError(error) {
    wx.showToast({
      title: error.message || '操作失败',
      icon: 'none',
      duration: 2000
    })
  }

  /**
   * 清除认证信息
   */
  clearAuth() {
    wx.removeStorageSync('token')
    wx.removeStorageSync('userInfo')
    const app = getApp()
    if (app) {
      app.globalData.token = null
      app.globalData.userInfo = null
    }
  }

  /**
   * 获取设备ID
   */
  getDeviceId() {
    let deviceId = wx.getStorageSync('deviceId')
    if (!deviceId) {
      deviceId = this.generateDeviceId()
      wx.setStorageSync('deviceId', deviceId)
    }
    return deviceId
  }

  /**
   * 生成设备ID
   */
  generateDeviceId() {
    return 'wx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
  }

  /**
   * 延迟函数
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  // 便捷方法
  get(url, options = {}) {
    return this.request(url, { ...options, method: 'GET' })
  }

  post(url, data, options = {}) {
    return this.request(url, { ...options, method: 'POST', data })
  }

  put(url, data, options = {}) {
    return this.request(url, { ...options, method: 'PUT', data })
  }

  delete(url, options = {}) {
    return this.request(url, { ...options, method: 'DELETE' })
  }
}

// 导出单例
module.exports = new Request()