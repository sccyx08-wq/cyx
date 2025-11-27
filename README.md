# 视频去水印小程序 📹

一个支持抖音、快手等主流平台的视频去水印小程序。

## ⚠️ 重要提示

### 技术限制

1. **需要后端API支持**
   - 微信小程序无法直接处理视频文件
   - 需要后端服务器来解析视频链接并去除水印
   - 小程序只负责前端交互和展示

2. **版权和法律问题**
   - 去除视频水印可能涉及版权问题
   - 请确保遵守相关平台的使用条款
   - 仅用于个人学习和研究，不得用于商业用途

3. **平台限制**
   - 各视频平台有反爬虫机制
   - 需要处理验证码、登录等问题
   - 可能需要定期更新解析算法

## 📋 功能特性

- ✅ 支持多平台：抖音、快手、火山、皮皮虾等
- ✅ 链接解析：自动识别视频平台和ID
- ✅ 视频下载：保存无水印视频到相册
- ✅ 历史记录：保存处理过的视频
- ✅ 剪贴板识别：自动检测剪贴板中的链接

## 🚀 快速开始

### 第一步：准备工作

1. **下载微信开发者工具**
   - 访问：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html
   - 下载并安装

2. **注册小程序账号**
   - 访问：https://mp.weixin.qq.com/
   - 注册并获取 AppID

### 第二步：配置项目

1. **打开项目**
   - 在微信开发者工具中打开 `去水印小程序` 文件夹
   - 填写 AppID

2. **配置API地址**
   - 打开 `app.js` 文件
   - 找到 `globalData.apiBaseUrl`
   - 替换为你的后端API地址：
   ```javascript
   globalData: {
     apiBaseUrl: 'https://your-api-domain.com/api', // 替换这里
     userInfo: null
   }
   ```

3. **添加图标**（可选）
   - 在 `images` 文件夹中添加以下图标：
     - `home.png` / `home-active.png` - 首页图标
     - `history.png` / `history-active.png` - 历史记录图标
   - 尺寸：81px × 81px

### 第三步：后端API开发

**重要：** 小程序需要后端API支持才能正常工作！

#### API接口规范

**接口地址：** `POST /api/remove-watermark`

**请求参数：**
```json
{
  "url": "https://www.douyin.com/video/1234567890",
  "platform": "douyin"
}
```

**响应格式：**
```json
{
  "success": true,
  "message": "处理成功",
  "videoUrl": "https://example.com/video.mp4",
  "title": "视频标题",
  "thumbnail": "https://example.com/thumb.jpg"
}
```

**错误响应：**
```json
{
  "success": false,
  "message": "处理失败的原因"
}
```

#### 后端实现建议

1. **使用Python实现**（推荐）
   - 使用 `requests` 库获取视频页面
   - 使用 `re` 或 `BeautifulSoup` 解析HTML
   - 提取无水印视频链接
   - 使用 `ffmpeg` 处理视频（如需要）

2. **使用Node.js实现**
   - 使用 `axios` 或 `fetch` 获取视频
   - 使用 `cheerio` 解析HTML
   - 提取视频链接

3. **使用现成的API服务**
   - 可以使用第三方去水印API服务
   - 注意选择可靠的服务商

## 📁 项目结构

```
去水印小程序/
├── app.js                 # 小程序入口
├── app.json              # 全局配置
├── app.wxss              # 全局样式
├── project.config.json   # 项目配置
├── sitemap.json          # 站点地图
├── pages/                # 页面目录
│   ├── index/           # 主页面（输入链接）
│   ├── result/          # 结果页面（显示处理结果）
│   └── history/         # 历史记录页面
├── utils/               # 工具函数
│   ├── videoParser.js   # 视频链接解析
│   └── api.js          # API请求工具
└── images/              # 图片资源
```

## 🔧 核心功能说明

### 1. 视频链接解析 (`utils/videoParser.js`)

- `detectPlatform(url)` - 检测视频平台
- `extractVideoId(url, platform)` - 提取视频ID
- `validateUrl(url)` - 验证链接格式
- `getPlatformName(platform)` - 获取平台中文名

### 2. API请求 (`utils/api.js`)

- `removeWatermark(url, platform)` - 调用后端API去除水印
- `downloadVideo(url, filename)` - 下载视频到相册

### 3. 页面功能

**主页面 (`pages/index/`)**
- 输入视频链接
- 自动识别平台
- 剪贴板粘贴
- 开始处理

**结果页面 (`pages/result/`)**
- 显示处理结果
- 视频预览
- 下载到相册
- 复制链接

**历史记录 (`pages/history/`)**
- 查看处理历史
- 重新下载
- 删除记录

## 📝 使用流程

1. **用户输入链接**
   - 复制视频分享链接
   - 粘贴到输入框
   - 或点击"粘贴"按钮

2. **系统验证**
   - 自动识别平台
   - 验证链接格式
   - 提取视频ID

3. **处理视频**
   - 调用后端API
   - 等待处理完成
   - 显示处理结果

4. **下载视频**
   - 预览视频
   - 保存到相册
   - 或复制链接

## ⚙️ 配置说明

### 修改API地址

在 `app.js` 中修改：
```javascript
globalData: {
  apiBaseUrl: 'https://your-api-domain.com/api'
}
```

### 添加新平台支持

在 `utils/videoParser.js` 中：

1. 在 `detectPlatform` 函数中添加平台检测
2. 在 `extractVideoId` 函数中添加ID提取逻辑
3. 在 `getPlatformName` 函数中添加平台名称

### 修改主题颜色

搜索所有 `.wxss` 文件中的 `#FF6B6B`，替换为你喜欢的颜色。

## 🐛 常见问题

### Q1: 小程序无法处理视频？
**A:** 小程序本身无法处理视频，需要后端API支持。请先搭建后端服务。

### Q2: API请求失败？
**A:** 
- 检查 `app.js` 中的 API 地址是否正确
- 检查后端服务是否正常运行
- 检查网络连接
- 查看控制台错误信息

### Q3: 下载视频失败？
**A:**
- 检查是否授权了相册访问权限
- 检查视频链接是否有效
- 检查网络连接

### Q4: 如何测试？
**A:**
1. 先搭建后端API服务
2. 在 `app.js` 中配置API地址
3. 使用测试链接进行测试
4. 查看控制台日志

## 🔒 安全提示

1. **API安全**
   - 建议使用HTTPS
   - 添加请求频率限制
   - 验证请求来源

2. **数据安全**
   - 不要在前端存储敏感信息
   - 视频链接建议加密传输
   - 定期清理历史记录

3. **合规使用**
   - 遵守平台使用条款
   - 尊重原创者权益
   - 仅用于个人学习

## 📚 后端API实现示例

### Python示例（Flask）

```python
from flask import Flask, request, jsonify
import requests
import re

app = Flask(__name__)

@app.route('/api/remove-watermark', methods=['POST'])
def remove_watermark():
    data = request.json
    url = data.get('url')
    platform = data.get('platform')
    
    try:
        # 根据平台调用不同的解析方法
        if platform == 'douyin':
            video_url = parse_douyin(url)
        elif platform == 'kuaishou':
            video_url = parse_kuaishou(url)
        else:
            return jsonify({
                'success': False,
                'message': '不支持的平台'
            })
        
        return jsonify({
            'success': True,
            'videoUrl': video_url,
            'title': '视频标题'
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'message': str(e)
        })

def parse_douyin(url):
    # 实现抖音视频解析逻辑
    # 这里需要根据实际情况实现
    pass

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
```

### Node.js示例（Express）

```javascript
const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.json());

app.post('/api/remove-watermark', async (req, res) => {
  const { url, platform } = req.body;
  
  try {
    let videoUrl;
    
    if (platform === 'douyin') {
      videoUrl = await parseDouyin(url);
    } else if (platform === 'kuaishou') {
      videoUrl = await parseKuaishou(url);
    } else {
      return res.json({
        success: false,
        message: '不支持的平台'
      });
    }
    
    res.json({
      success: true,
      videoUrl: videoUrl,
      title: '视频标题'
    });
  } catch (error) {
    res.json({
      success: false,
      message: error.message
    });
  }
});

async function parseDouyin(url) {
  // 实现抖音视频解析逻辑
}

app.listen(5000, () => {
  console.log('Server running on port 5000');
});
```

## 🎯 下一步优化

1. **功能增强**
   - 支持更多平台
   - 批量处理
   - 视频编辑功能

2. **用户体验**
   - 处理进度显示
   - 断点续传
   - 云存储

3. **性能优化**
   - 视频压缩
   - 缓存机制
   - CDN加速

## 📄 许可证

本项目仅供学习和研究使用。

## ⚠️ 免责声明

- 本工具仅用于技术学习和研究
- 请遵守相关平台的使用条款
- 不得用于商业用途
- 使用本工具产生的任何后果由使用者自行承担

---

**祝你开发顺利！** 🚀

如有问题，请查看代码注释或参考微信小程序官方文档。

