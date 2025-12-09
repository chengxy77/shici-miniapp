/**
 * 认证相关工具函数
 * 符合微信小程序开发规范
 */
const app = getApp()

const TOKEN_KEY = 'token'
const USER_INFO_KEY = 'userInfo'
const DEVICE_ID_KEY = 'deviceId'

// Token存储相关配置
const TOKEN_CONFIG = {
  // Token过期缓冲时间（秒）
  bufferTime: 300, // 5分钟
  // 最长刷新间隔（秒）
  maxRefreshInterval: 3600 // 1小时
}

// 检查是否已登录
const checkLogin = () => {
  const token = wx.getStorageSync(TOKEN_KEY)
  const userInfo = wx.getStorageSync(USER_INFO_KEY)
  return !!(token && userInfo)
}

// 获取token
const getToken = () => {
  return wx.getStorageSync(TOKEN_KEY)
}

// 获取用户信息
const getUserInfo = () => {
  return wx.getStorageSync(USER_INFO_KEY)
}

// 保存登录信息（使用常量键名）
const saveLoginInfo = (token, userInfo) => {
  try {
    wx.setStorageSync(TOKEN_KEY, token)
    wx.setStorageSync(USER_INFO_KEY, userInfo)

    // 更新全局数据
    if (app) {
      app.globalData.token = token
      app.globalData.userInfo = userInfo
    }

    // 记录登录时间
    wx.setStorageSync('loginTime', Date.now())
    return true
  } catch (error) {
    console.error('保存登录信息失败:', error)
    return false
  }
}

// 清除登录信息（完整清理）
const clearLoginInfo = () => {
  try {
    // 清除存储
    wx.removeStorageSync(TOKEN_KEY)
    wx.removeStorageSync(USER_INFO_KEY)
    wx.removeStorageSync('loginTime')
    wx.removeStorageSync('refreshTime')

    // 清除全局数据
    if (app) {
      app.globalData.token = null
      app.globalData.userInfo = null
    }

    return true
  } catch (error) {
    console.error('清除登录信息失败:', error)
    return false
  }
}

// 检查Token是否需要刷新
const shouldRefreshToken = () => {
  const loginTime = wx.getStorageSync('loginTime')
  const refreshTime = wx.getStorageSync('refreshTime')

  if (!loginTime) return false

  const now = Date.now()
  const timeSinceLogin = (now - loginTime) / 1000 // 转换为秒

  // 如果超过缓冲时间且超过最长刷新间隔，则需要刷新
  return timeSinceLogin > TOKEN_CONFIG.bufferTime &&
         (!refreshTime || (now - refreshTime) / 1000 > TOKEN_CONFIG.maxRefreshInterval)
}

// 记录Token刷新时间
const recordTokenRefresh = () => {
  wx.setStorageSync('refreshTime', Date.now())
}

// 检查登录状态，未登录则跳转到登录页
const requireAuth = (showModal = false) => {
  if (!checkLogin()) {
    if (showModal) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        showCancel: false,
        confirmText: '去登录',
        success: () => {
          wx.navigateTo({
            url: '/pages/common/login/index'
          })
        }
      })
    } else {
      wx.navigateTo({
        url: '/pages/common/login/index'
      })
    }
    return false
  }
  return true
}

// 微信登录
const wxLogin = () => {
  return new Promise((resolve, reject) => {
    wx.login({
      success: (res) => {
        if (res.code) {
          resolve(res.code)
        } else {
          reject(new Error('微信登录失败'))
        }
      },
      fail: reject
    })
  })
}

// 获取用户信息
const getUserProfile = () => {
  return new Promise((resolve, reject) => {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: resolve,
      fail: reject
    })
  })
}

module.exports = {
  checkLogin,
  getToken,
  getUserInfo,
  saveLoginInfo,
  clearLoginInfo,
  shouldRefreshToken,
  recordTokenRefresh,
  wxLogin,
  getUserProfile,
  requireAuth,
  // 导出常量供其他模块使用
  TOKEN_KEY,
  USER_INFO_KEY,
  DEVICE_ID_KEY,
  TOKEN_CONFIG
}