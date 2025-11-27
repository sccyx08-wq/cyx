/**
 * 视频链接解析工具
 * 支持解析抖音、快手等平台的视频链接
 */

/**
 * 检测视频平台类型
 * @param {String} url - 视频链接
 * @returns {String} 平台类型：douyin, kuaishou, huoshan, pipixia, 或其他
 */
function detectPlatform(url) {
  if (!url) return null

  const urlLower = url.toLowerCase()

  if (urlLower.includes('douyin.com') || urlLower.includes('iesdouyin.com')) {
    return 'douyin'
  }
  if (urlLower.includes('kuaishou.com') || urlLower.includes('chenzhongtech.com')) {
    return 'kuaishou'
  }
  if (urlLower.includes('huoshan.com') || urlLower.includes('hotsoon.com')) {
    return 'huoshan'
  }
  if (urlLower.includes('pipixia.com') || urlLower.includes('pipix.com')) {
    return 'pipixia'
  }
  if (urlLower.includes('xiaohongshu.com') || urlLower.includes('xhslink.com')) {
    return 'xiaohongshu'
  }

  return 'unknown'
}

/**
 * 从链接中提取视频ID
 * @param {String} url - 视频链接
 * @param {String} platform - 平台类型
 * @returns {String} 视频ID
 */
function extractVideoId(url, platform) {
  if (!url || !platform) return null

  try {
    // 清理URL，移除空格和特殊字符
    url = url.trim().split(/\s+/)[0] // 只取第一个URL部分
    
    switch (platform) {
      case 'douyin':
        // 抖音完整链接格式：https://www.douyin.com/video/1234567890
        const douyinMatch = url.match(/video\/(\d+)/)
        if (douyinMatch) return douyinMatch[1]
        
        // 抖音短链接格式：https://v.douyin.com/xxxxx/ 或 https://v.douyin.com/xxxxx
        // 匹配 v.douyin.com 或 www.douyin.com 后面的ID
        const shortMatch = url.match(/(?:v|www)\.douyin\.com\/([a-zA-Z0-9]+)/)
        if (shortMatch) return shortMatch[1]
        
        // 备用匹配：匹配 douyin.com/ 后面的任何字母数字组合
        const fallbackMatch = url.match(/douyin\.com\/([a-zA-Z0-9]+)/)
        if (fallbackMatch) return fallbackMatch[1]
        break

      case 'kuaishou':
        // 快手链接格式：https://www.kuaishou.com/short-video/3x1234567890
        const kuaishouMatch = url.match(/short-video\/([a-zA-Z0-9]+)/)
        if (kuaishouMatch) return kuaishouMatch[1]
        break

      case 'huoshan':
        // 火山链接格式
        const huoshanMatch = url.match(/item_id=(\d+)/)
        if (huoshanMatch) return huoshanMatch[1]
        break

      case 'pipixia':
        // 皮皮虾链接格式
        const pipixiaMatch = url.match(/item\/(\d+)/)
        if (pipixiaMatch) return pipixiaMatch[1]
        break

      default:
        return null
    }
  } catch (e) {
    console.error('提取视频ID失败', e)
    return null
  }

  return null
}

/**
 * 验证链接格式
 * @param {String} url - 视频链接
 * @returns {Object} {valid: Boolean, platform: String, message: String}
 */
function validateUrl(url) {
  if (!url || typeof url !== 'string') {
    return {
      valid: false,
      platform: null,
      message: '请输入视频链接'
    }
  }

  // 清理URL：移除前后空格，只取第一个URL部分（处理复制粘贴时带其他文字的情况）
  const cleanedUrl = url.trim().split(/\s+/).find(part => /^https?:\/\//.test(part)) || url.trim()
  
  // 基本URL格式验证
  const urlPattern = /^https?:\/\/.+/
  if (!urlPattern.test(cleanedUrl)) {
    return {
      valid: false,
      platform: null,
      message: '链接格式不正确，请以 http:// 或 https:// 开头'
    }
  }

  const platform = detectPlatform(cleanedUrl)
  
  if (platform === 'unknown') {
    return {
      valid: false,
      platform: null,
      message: '暂不支持该平台的视频，目前支持：抖音、快手、火山、皮皮虾等'
    }
  }

  const videoId = extractVideoId(cleanedUrl, platform)
  if (!videoId) {
    return {
      valid: false,
      platform: platform,
      message: '无法从链接中提取视频ID，请检查链接是否正确'
    }
  }

  return {
    valid: true,
    platform: platform,
    videoId: videoId,
    message: '链接验证通过',
    cleanedUrl: cleanedUrl  // 返回清理后的URL
  }
}

/**
 * 获取平台中文名称
 * @param {String} platform - 平台类型
 * @returns {String} 平台中文名称
 */
function getPlatformName(platform) {
  const platformMap = {
    'douyin': '抖音',
    'kuaishou': '快手',
    'huoshan': '火山小视频',
    'pipixia': '皮皮虾',
    'xiaohongshu': '小红书',
    'unknown': '未知平台'
  }
  return platformMap[platform] || '未知平台'
}

module.exports = {
  detectPlatform,
  extractVideoId,
  validateUrl,
  getPlatformName
}

