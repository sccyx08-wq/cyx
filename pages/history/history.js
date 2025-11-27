// pages/history/history.js
const api = require('../../utils/api.js')

Page({
  data: {
    historyList: [],
    isEmpty: true
  },

  onLoad() {
    this.loadHistory()
  },

  onShow() {
    this.loadHistory()
  },

  onPullDownRefresh() {
    this.loadHistory(() => {
      wx.stopPullDownRefresh()
    })
  },

  // 加载历史记录
  loadHistory(callback) {
    try {
      const history = wx.getStorageSync('videoHistory') || []
      
      this.setData({
        historyList: history,
        isEmpty: history.length === 0
      })

      if (callback) callback()
    } catch (e) {
      console.error('加载历史记录失败', e)
      if (callback) callback()
    }
  },

  // 查看详情
  viewDetail(e) {
    const item = e.currentTarget.dataset.item
    wx.navigateTo({
      url: `/pages/result/result?videoUrl=${encodeURIComponent(item.videoUrl)}&title=${encodeURIComponent(item.title)}&platform=${item.platform}`
    })
  },

  // 下载视频
  async downloadVideo(e) {
    const item = e.currentTarget.dataset.item
    
    try {
      const filename = `${item.title}_${item.id}.mp4`
      await api.downloadVideo(item.videoUrl, filename)
    } catch (error) {
      console.error('下载失败', error)
      wx.showModal({
        title: '下载失败',
        content: error.message || '下载视频时发生错误',
        showCancel: false
      })
    }
  },

  // 删除记录
  deleteItem(e) {
    const id = e.currentTarget.dataset.id
    const item = this.data.historyList.find(h => h.id === id)
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除"${item.title}"吗？`,
      success: (res) => {
        if (res.confirm) {
          this.doDelete(id)
        }
      }
    })
  },

  // 执行删除
  doDelete(id) {
    try {
      const history = wx.getStorageSync('videoHistory') || []
      const filtered = history.filter(item => item.id !== id)
      wx.setStorageSync('videoHistory', filtered)
      
      wx.showToast({
        title: '删除成功',
        icon: 'success'
      })
      
      this.loadHistory()
    } catch (e) {
      console.error('删除失败', e)
      wx.showToast({
        title: '删除失败',
        icon: 'none'
      })
    }
  },

  // 清空历史
  clearHistory() {
    if (this.data.historyList.length === 0) {
      return
    }

    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有历史记录吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.setStorageSync('videoHistory', [])
            wx.showToast({
              title: '清空成功',
              icon: 'success'
            })
            this.loadHistory()
          } catch (e) {
            wx.showToast({
              title: '清空失败',
              icon: 'none'
            })
          }
        }
      }
    })
  },

  // 格式化时间
  formatTime(timestamp) {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now - date
    
    if (diff < 60000) return '刚刚'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`
    
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }
})

