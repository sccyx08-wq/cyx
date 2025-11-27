// pages/result/result.js
const api = require('../../utils/api.js')
const videoParser = require('../../utils/videoParser.js')

Page({
  data: {
    videoUrl: '',
    title: '',
    platform: '',
    platformName: '',
    isDownloading: false
  },

  onLoad(options) {
    const videoUrl = decodeURIComponent(options.videoUrl || '')
    const title = decodeURIComponent(options.title || '视频')
    const platform = options.platform || ''

    this.setData({
      videoUrl: videoUrl,
      title: title,
      platform: platform,
      platformName: videoParser.getPlatformName(platform)
    })
  },

  // 预览视频
  previewVideo() {
    if (!this.data.videoUrl) {
      wx.showToast({
        title: '视频地址无效',
        icon: 'none'
      })
      return
    }

    wx.previewMedia({
      sources: [{
        url: this.data.videoUrl,
        type: 'video',
        poster: ''
      }],
      fail: (err) => {
        console.error('预览失败', err)
        wx.showToast({
          title: '预览失败',
          icon: 'none'
        })
      }
    })
  },

  // 下载视频
  async downloadVideo() {
    if (!this.data.videoUrl) {
      wx.showToast({
        title: '视频地址无效',
        icon: 'none'
      })
      return
    }

    // 检查授权
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.writePhotosAlbum'] === false) {
          wx.showModal({
            title: '需要授权',
            content: '保存视频需要访问相册权限，请在设置中开启',
            success: (modalRes) => {
              if (modalRes.confirm) {
                wx.openSetting()
              }
            }
          })
          return
        }
        this.doDownload()
      },
      fail: () => {
        this.doDownload()
      }
    })
  },

  // 执行下载
  async doDownload() {
    this.setData({
      isDownloading: true
    })

    try {
      const filename = `${this.data.title}_${Date.now()}.mp4`
      await api.downloadVideo(this.data.videoUrl, filename)
      
    } catch (error) {
      console.error('下载失败', error)
      wx.showModal({
        title: '下载失败',
        content: error.message || '下载视频时发生错误，请稍后重试',
        showCancel: false
      })
    } finally {
      this.setData({
        isDownloading: false
      })
    }
  },

  // 复制链接
  copyLink() {
    if (!this.data.videoUrl) {
      wx.showToast({
        title: '视频地址无效',
        icon: 'none'
      })
      return
    }

    wx.setClipboardData({
      data: this.data.videoUrl,
      success: () => {
        wx.showToast({
          title: '链接已复制',
          icon: 'success'
        })
      }
    })
  },

  // 重新处理
  goBack() {
    wx.navigateBack()
  }
})

