// 简化版本的app.js
// 移除对utils/api.js和utils/auth.js的依赖

App({
  globalData: {
    userInfo: null,
    token: null,
    baseUrl: 'http://127.0.0.1:3000/api', // 开发环境
    // baseUrl: 'https://api.shici.minapp.com/api', // 生产环境
    systemInfo: null,
    networkType: 'wifi'
  },

  onLaunch: function (options) {
    console.log('📱 小程序启动', options)

    // 获取系统信息
    this.getSystemInfo()

    // 监听网络状态
    this.watchNetworkStatus()

    // 初始化用户信息
    this.initUserInfo()

    // 检查更新
    this.checkUpdate()
  },

  onShow: function (options) {
    console.log('📱 小程序显示', options)
  },

  onHide: function () {
    console.log('📱 小程序隐藏')
  },

  onError: function (error) {
    console.error('❌ 小程序错误:', error)
    // 可以在这里上报错误
  },

  // 获取系统信息
  getSystemInfo: function () {
    const that = this

    try {
      // 优先使用新API
      if (wx.getWindowInfo && wx.getDeviceInfo && wx.getAppBaseInfo) {
        const windowInfo = wx.getWindowInfo()
        const deviceInfo = wx.getDeviceInfo()
        const appBaseInfo = wx.getAppBaseInfo()

        that.globalData.systemInfo = {
          ...windowInfo,
          ...deviceInfo,
          ...appBaseInfo,
          platform: deviceInfo.platform,
          version: appBaseInfo.version,
          SDKVersion: appBaseInfo.SDKVersion || appBaseInfo.SDKVersion
        }
        console.log('✅ 系统信息(新API):', that.globalData.systemInfo.platform, that.globalData.systemInfo.version)
      } else {
        // 降级使用旧API
        wx.getSystemInfo({
          success: function (res) {
            that.globalData.systemInfo = res
            console.log('✅ 系统信息(旧API):', res.platform, res.version)
          },
          fail: function (err) {
            console.error('❌ 获取系统信息失败:', err)
            // 设置默认值
            that.globalData.systemInfo = {
              platform: 'devtools',
              version: '8.0.5',
              SDKVersion: '2.19.4'
            }
          }
        })
      }
    } catch (error) {
      console.error('❌ 系统信息获取异常:', error)
      // 设置默认值
      that.globalData.systemInfo = {
        platform: 'devtools',
        version: '8.0.5',
        SDKVersion: '2.19.4'
      }
    }
  },

  // 监听网络状态
  watchNetworkStatus: function () {
    const that = this

    try {
      wx.getNetworkType({
        success: function (res) {
          that.globalData.networkType = res.networkType
          console.log('🌐 网络类型:', res.networkType)
        },
        fail: function () {
          // 默认为wifi
          that.globalData.networkType = 'wifi'
        }
      })

      // 监听网络状态变化
      if (wx.onNetworkStatusChange) {
        wx.onNetworkStatusChange(function (res) {
          that.globalData.networkType = res.networkType
          if (!res.isConnected) {
            wx.showToast({
              title: '网络连接异常',
              icon: 'none',
              duration: 2000
            })
          }
        })
      }
    } catch (error) {
      console.error('❌ 网络状态监听异常:', error)
    }
  },

  // 初始化用户信息
  initUserInfo: function () {
    try {
      const token = wx.getStorageSync('token')
      const userInfo = wx.getStorageSync('userInfo')

      if (token) {
        this.globalData.token = token
      }

      if (userInfo) {
        this.globalData.userInfo = userInfo
      }

      // 开发环境下，如果没有用户信息，创建一个模拟用户
      if (!this.globalData.userInfo) {
        this.globalData.userInfo = {
          id: 1,
          nickname: '测试用户',
          avatar_url: '',
          role: 'student'
        }
        console.log('🔧 开发环境：使用模拟用户信息')
      }

      console.log('👤 用户信息初始化完成')
    } catch (error) {
      console.error('❌ 用户信息初始化失败:', error)
    }
  },

  // 自动登录
  autoLogin: function () {
    const that = this

    try {
      wx.login({
        success: function (res) {
          if (res.code) {
            console.log('🔐 获取微信登录码成功')
            // 这里可以获取用户信息
            if (wx.getUserProfile) {
              wx.getUserProfile({
                desc: '用于完善用户资料',
                success: function (userRes) {
                  that.login(res.code, userRes.userInfo)
                },
                fail: function (err) {
                  console.log('⚠️ 获取用户信息失败:', err)
                }
              })
            }
          }
        },
        fail: function (err) {
          console.error('❌ 微信登录失败:', err)
        }
      })
    } catch (error) {
      console.error('❌ 自动登录异常:', error)
    }
  },

  // 登录
  login: function (code, userInfo) {
    const that = this

    try {
      wx.showLoading({
        title: '登录中...'
      })

      const fullUrl = `${that.globalData.baseUrl}/auth/login`

      wx.request({
        url: fullUrl,
        method: 'POST',
        data: {
          code: code,
          userInfo: userInfo
        },
        success: function (res) {
          wx.hideLoading()

          if (res.statusCode === 200 && res.data.success) {
            const { token, user } = res.data.data

            // 保存token和用户信息
            wx.setStorageSync('token', token)
            wx.setStorageSync('userInfo', user)

            that.globalData.token = token
            that.globalData.userInfo = user

            wx.showToast({
              title: '登录成功',
              icon: 'success'
            })

            console.log('✅ 登录成功')
          } else {
            wx.showToast({
              title: res.data?.message || '登录失败',
              icon: 'none'
            })
          }
        },
        fail: function (err) {
          wx.hideLoading()
          wx.showToast({
            title: '网络错误',
            icon: 'none'
          })
          console.error('❌ 登录请求失败:', err)
        }
      })
    } catch (error) {
      wx.hideLoading()
      console.error('❌ 登录异常:', error)
    }
  },

  // 检查更新
  checkUpdate: function () {
    try {
      if (wx.canIUse('getUpdateManager')) {
        const updateManager = wx.getUpdateManager()

        updateManager.onCheckForUpdate(function (res) {
          console.log('🔄 检查更新:', res.hasUpdate)
        })

        updateManager.onUpdateReady(function () {
          wx.showModal({
            title: '更新提示',
            content: '新版本已经准备好，是否重启应用？',
            success: function (res) {
              if (res.confirm) {
                updateManager.applyUpdate()
              }
            }
          })
        })

        updateManager.onUpdateFailed(function () {
          wx.showModal({
            title: '更新失败',
            content: '新版本下载失败，请检查网络连接',
            showCancel: false
          })
        })
      }
    } catch (error) {
      console.error('❌ 检查更新异常:', error)
    }
  },

  // 统一请求方法
  request: function (options) {
    console.log('🌐 使用app统一请求方法')

    const url = options.url.startsWith('http')
      ? options.url
      : `${this.globalData.baseUrl}${options.url}`

    return new Promise((resolve, reject) => {
      wx.request({
        url: url,
        method: options.method || 'GET',
        data: options.data || {},
        header: {
          'Content-Type': 'application/json',
          'Authorization': this.globalData.token ? `Bearer ${this.globalData.token}` : '',
          ...options.header
        },
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data)
          } else {
            reject(new Error(`HTTP ${res.statusCode}: ${res.data?.message || '请求失败'}`))
          }
        },
        fail: (err) => {
          reject(err)
        }
      })
    })
  },

  // 清除用户信息
  clearUserInfo: function () {
    try {
      this.globalData.token = null
      this.globalData.userInfo = null
      wx.removeStorageSync('token')
      wx.removeStorageSync('userInfo')
      console.log('🗑️ 用户信息已清除')
    } catch (error) {
      console.error('❌ 清除用户信息失败:', error)
    }
  },

  // 显示错误提示
  showError: function (message) {
    try {
      wx.showToast({
        title: message || '操作失败',
        icon: 'none',
        duration: 2000
      })
    } catch (error) {
      console.error('❌ 显示错误提示失败:', error)
    }
  },

  // 显示成功提示
  showSuccess: function (message) {
    try {
      wx.showToast({
        title: message || '操作成功',
        icon: 'success',
        duration: 2000
      })
    } catch (error) {
      console.error('❌ 显示成功提示失败:', error)
    }
  },

  // 获取用户信息
  getUserInfo: function () {
    return this.globalData.userInfo || null;
  },

  // 设置用户信息
  setUserInfo: function (userInfo) {
    this.globalData.userInfo = userInfo;
    if (userInfo) {
      wx.setStorageSync('userInfo', userInfo);
    } else {
      wx.removeStorageSync('userInfo');
    }
  },

  // 获取用户token
  getToken: function () {
    return this.globalData.token || null;
  },

  // 设置用户token
  setToken: function (token) {
    this.globalData.token = token;
    if (token) {
      wx.setStorageSync('token', token);
    } else {
      wx.removeStorageSync('token');
    }
  },

  // 检查用户是否登录
  isLoggedIn: function () {
    return !!(this.globalData.userInfo && this.globalData.token);
  }
})