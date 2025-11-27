/**
 * API请求工具
 * 用于与后端服务器通信，处理视频去水印
 */

const app = getApp()

/**
 * 调用后端API去除水印
 * @param {String} videoUrl - 视频链接
 * @param {String} platform - 平台类型
 * @returns {Promise} 返回处理结果
 */
function removeWatermark(videoUrl, platform) {
  return new Promise((resolve, reject) => {
    wx.showLoading({
      title: '正在处理...',
      mask: true
    })

    // 检查API地址是否配置
    const apiBaseUrl = app.globalData.apiBaseUrl
    if (!apiBaseUrl || apiBaseUrl.includes('your-api-domain.com')) {
      wx.hideLoading()
      reject(new Error('请先配置后端API地址！\n在 app.js 中修改 apiBaseUrl'))
      return
    }

    // 注意：这里需要替换为你的实际后端API地址
    const apiUrl = `${apiBaseUrl}/remove-watermark`
    
    // 调试信息
    console.log('请求API:', apiUrl)
    console.log('请求参数:', { url: videoUrl, platform: platform })
    
    wx.request({
      url: apiUrl,
      method: 'POST',
      data: {
        url: videoUrl,
        platform: platform
      },
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        wx.hideLoading()
        console.log('API响应:', res)
        
        if (res.statusCode === 200) {
          if (res.data && res.data.success) {
            resolve(res.data)
          } else {
            reject(new Error(res.data?.message || '处理失败'))
          }
        } else {
          reject(new Error(`服务器错误：${res.statusCode}`))
        }
      },
      fail: (err) => {
        wx.hideLoading()
        console.error('API请求失败', err)
        console.error('请求URL:', apiUrl)
        console.error('错误详情:', err.errMsg)
        
        // 更详细的错误提示
        let errorMsg = '网络请求失败'
        if (err.errMsg) {
          if (err.errMsg.includes('timeout')) {
            errorMsg = '请求超时，请检查网络连接'
          } else if (err.errMsg.includes('fail')) {
            errorMsg = `请求失败：${err.errMsg}\n\n请检查：\n1. API地址是否正确\n2. 后端服务是否运行\n3. 是否配置了域名白名单`
          } else {
            errorMsg = `请求失败：${err.errMsg}`
          }
        }
        reject(new Error(errorMsg))
      }
    })
  })
}

/**
 * 下载视频到本地
 * @param {String} videoUrl - 视频URL
 * @param {String} filename - 文件名
 * @returns {Promise} 返回下载结果
 */
function downloadVideo(videoUrl, filename) {
  return new Promise((resolve, reject) => {
    wx.showLoading({
      title: '正在下载...',
      mask: true
    })

    wx.downloadFile({
      url: videoUrl,
      success: (res) => {
        if (res.statusCode === 200) {
          // 保存视频到相册
          wx.saveVideoToPhotosAlbum({
            filePath: res.tempFilePath,
            success: () => {
              wx.hideLoading()
              wx.showToast({
                title: '保存成功',
                icon: 'success'
              })
              resolve(res.tempFilePath)
            },
            fail: (err) => {
              wx.hideLoading()
              if (err.errMsg.includes('auth deny')) {
                wx.showModal({
                  title: '需要授权',
                  content: '保存视频需要访问相册权限，请在设置中开启',
                  showCancel: false
                })
              }
              reject(err)
            }
          })
        } else {
          wx.hideLoading()
          reject(new Error('下载失败'))
        }
      },
      fail: (err) => {
        wx.hideLoading()
        console.error('下载失败', err)
        reject(new Error('下载失败，请检查网络连接'))
      }
    })
  })
}

module.exports = {
  removeWatermark,
  downloadVideo
}

