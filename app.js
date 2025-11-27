// app.js
App({
  onLaunch() {
    // 初始化存储
    this.initStorage()
    
    // 检查更新
    this.checkUpdate()
  },

  // 初始化存储
  initStorage() {
    const history = wx.getStorageSync('videoHistory') || []
    if (history.length === 0) {
      wx.setStorageSync('videoHistory', [])
    }
  },

  // 检查小程序更新
  checkUpdate() {
    if (wx.canIUse('getUpdateManager')) {
      const updateManager = wx.getUpdateManager()
      updateManager.onCheckForUpdate((res) => {
        if (res.hasUpdate) {
          updateManager.onUpdateReady(() => {
            wx.showModal({
              title: '更新提示',
              content: '新版本已经准备好，是否重启应用？',
              success: (res) => {
                if (res.confirm) {
                  updateManager.applyUpdate()
                }
              }
            })
          })
        }
      })
    }
  },

  // 全局配置
  globalData: {
    // ⚠️ 重要：请替换为你的实际后端API地址
    // 本地开发：'http://localhost:5000/api'
    // 服务器部署：'https://your-server.com/api'
    // 默认使用本地开发地址（需要启动backend服务）
    apiBaseUrl: 'http://localhost:5000/api', // 替换为你的后端API地址
    userInfo: null
  }
})

