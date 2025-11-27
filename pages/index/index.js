// pages/index/index.js
const videoParser = require('../../utils/videoParser.js')
const api = require('../../utils/api.js')

Page({
  data: {
    videoUrl: '',
    platform: null,
    isProcessing: false,
    supportedPlatforms: [
      { name: '抖音', icon: '🎵' },
      { name: '快手', icon: '⚡' },
      { name: '火山', icon: '🔥' },
      { name: '皮皮虾', icon: '🦐' }
    ]
  },

  onLoad() {
    // 检查剪贴板
    this.checkClipboard()
  },

  // 检查剪贴板内容
  checkClipboard() {
    wx.getClipboardData({
      success: (res) => {
        const text = res.data
        if (text && (text.includes('douyin.com') || text.includes('kuaishou.com'))) {
          wx.showModal({
            title: '检测到视频链接',
            content: `是否使用剪贴板中的链接？\n${text.substring(0, 50)}...`,
            success: (modalRes) => {
              if (modalRes.confirm) {
                this.setData({
                  videoUrl: text
                })
                this.validateUrl()
              }
            }
          })
        }
      }
    })
  },

  // 输入视频链接
  onUrlInput(e) {
    this.setData({
      videoUrl: e.detail.value
    })
  },

  // 粘贴链接
  pasteUrl() {
    wx.getClipboardData({
      success: (res) => {
        this.setData({
          videoUrl: res.data
        })
        this.validateUrl()
      },
      fail: () => {
        wx.showToast({
          title: '获取剪贴板失败',
          icon: 'none'
        })
      }
    })
  },

  // 清空输入
  clearUrl() {
    this.setData({
      videoUrl: '',
      platform: null
    })
  },

  // 验证链接
  validateUrl() {
    const url = this.data.videoUrl.trim()
    if (!url) {
      return false
    }

    const result = videoParser.validateUrl(url)
    
    if (result.valid) {
      // 使用清理后的URL更新输入框
      if (result.cleanedUrl && result.cleanedUrl !== url) {
        this.setData({
          videoUrl: result.cleanedUrl,
          platform: result.platform
        })
      } else {
        this.setData({
          platform: result.platform
        })
      }
      return true
    } else {
      wx.showToast({
        title: result.message,
        icon: 'none',
        duration: 2000
      })
      return false
    }
  },

  // 开始处理
  async startProcess() {
    let url = this.data.videoUrl.trim()
    
    if (!url) {
      wx.showToast({
        title: '请输入视频链接',
        icon: 'none'
      })
      return
    }

    // 验证链接（会自动清理URL）
    const validationResult = videoParser.validateUrl(url)
    if (!validationResult.valid) {
      wx.showToast({
        title: validationResult.message,
        icon: 'none',
        duration: 2000
      })
      return
    }

    // 使用清理后的URL
    if (validationResult.cleanedUrl) {
      url = validationResult.cleanedUrl
      this.setData({
        videoUrl: url,
        platform: validationResult.platform
      })
    }

    this.setData({
      isProcessing: true
    })

    try {
      // 调用API处理视频
      const result = await api.removeWatermark(url, validationResult.platform)
      
      // 保存到历史记录
      this.saveToHistory(url, result)
      
      // 跳转到结果页面
      wx.navigateTo({
        url: `/pages/result/result?videoUrl=${encodeURIComponent(result.videoUrl)}&title=${encodeURIComponent(result.title || '视频')}&platform=${this.data.platform}`
      })
      
    } catch (error) {
      console.error('处理失败', error)
      wx.showModal({
        title: '处理失败',
        content: error.message || '处理视频时发生错误，请稍后重试',
        showCancel: false
      })
    } finally {
      this.setData({
        isProcessing: false
      })
    }
  },

  // 保存到历史记录
  saveToHistory(url, result) {
    try {
      const history = wx.getStorageSync('videoHistory') || []
      const historyItem = {
        id: Date.now().toString(),
        originalUrl: url,
        videoUrl: result.videoUrl,
        title: result.title || '视频',
        platform: this.data.platform,
        platformName: videoParser.getPlatformName(this.data.platform),
        createTime: Date.now(),
        thumbnail: result.thumbnail || ''
      }
      
      // 添加到开头
      history.unshift(historyItem)
      
      // 最多保存50条
      if (history.length > 50) {
        history.pop()
      }
      
      wx.setStorageSync('videoHistory', history)
    } catch (e) {
      console.error('保存历史记录失败', e)
    }
  },

  // 查看示例
  showExample() {
    wx.showModal({
      title: '链接示例',
      content: '抖音：https://www.douyin.com/video/1234567890\n\n快手：https://www.kuaishou.com/short-video/3x1234567890\n\n请复制完整的视频链接',
      showCancel: false
    })
  }
})

