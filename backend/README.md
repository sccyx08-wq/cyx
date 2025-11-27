# 视频去水印后端服务

基于 Flask 的视频去水印后端API服务。

## 🚀 快速开始

### 1. 安装依赖

```bash
# 进入backend目录
cd backend

# 安装Python依赖
pip install -r requirements.txt
```

### 2. 运行服务

```bash
# 直接运行
python app.py

# 或者使用gunicorn（生产环境推荐）
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### 3. 测试服务

```bash
# 健康检查
curl http://localhost:5000/api/health

# 测试去水印接口
curl -X POST http://localhost:5000/api/remove-watermark \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://v.douyin.com/zwCMI1tYCLw/",
    "platform": "douyin"
  }'
```

## 📁 项目结构

```
backend/
├── app.py              # 主应用文件
├── requirements.txt    # Python依赖
└── README.md          # 说明文档
```

## 🔧 配置说明

### 修改端口

在 `app.py` 最后修改：

```python
app.run(
    host='0.0.0.0',
    port=5000,  # 修改这里
    debug=True
)
```

### 生产环境部署

推荐使用 gunicorn：

```bash
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

或使用 uWSGI、Nginx 反向代理等。

## ⚠️ 重要提示

### 1. 反爬虫机制

抖音等平台有反爬虫机制，实际使用时可能需要：

- 使用代理IP池
- 处理验证码
- 模拟登录获取token
- 使用selenium等工具处理JavaScript
- 解析加密数据

### 2. 实现真实解析逻辑

当前代码提供的是框架，需要根据实际情况实现：

1. **抖音解析**
   - 处理短链接重定向
   - 从HTML中提取视频数据
   - 解析JSON数据获取视频URL
   - 处理加密和签名

2. **其他平台**
   - 类似抖音的解析方法
   - 根据各平台的实际API实现

### 3. 使用第三方服务

如果自己实现困难，可以考虑：

- 使用现成的去水印API服务
- 使用爬虫框架（如scrapy）
- 使用无头浏览器（如selenium、playwright）

## 📝 API接口说明

### 健康检查

**GET** `/api/health`

**响应：**
```json
{
  "status": "ok",
  "message": "服务正常运行",
  "version": "1.0.0"
}
```

### 去除水印

**POST** `/api/remove-watermark`

**请求体：**
```json
{
  "url": "https://v.douyin.com/zwCMI1tYCLw/",
  "platform": "douyin"
}
```

**成功响应：**
```json
{
  "success": true,
  "message": "处理成功",
  "videoUrl": "https://example.com/video.mp4",
  "title": "视频标题",
  "thumbnail": "https://example.com/thumb.jpg",
  "duration": 30
}
```

**失败响应：**
```json
{
  "success": false,
  "message": "错误信息"
}
```

## 🔍 调试技巧

### 查看日志

服务运行时会输出详细日志，包括：
- 请求信息
- 解析过程
- 错误信息

### 测试接口

使用 Postman 或 curl 测试：

```bash
# 测试健康检查
curl http://localhost:5000/api/health

# 测试去水印
curl -X POST http://localhost:5000/api/remove-watermark \
  -H "Content-Type: application/json" \
  -d '{"url": "你的链接", "platform": "douyin"}'
```

## 🛠️ 进阶实现

### 使用 Selenium（处理JavaScript）

```python
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

def parse_with_selenium(url):
    options = Options()
    options.add_argument('--headless')
    driver = webdriver.Chrome(options=options)
    
    try:
        driver.get(url)
        # 等待页面加载
        time.sleep(3)
        # 提取视频URL
        video_url = driver.execute_script("return window.videoUrl;")
        return video_url
    finally:
        driver.quit()
```

### 使用代理IP

```python
proxies = {
    'http': 'http://proxy.example.com:8080',
    'https': 'https://proxy.example.com:8080'
}

response = requests.get(url, headers=HEADERS, proxies=proxies)
```

## 📚 参考资源

- Flask官方文档：https://flask.palletsprojects.com/
- requests文档：https://requests.readthedocs.io/
- 抖音API研究（需要自行搜索）

## ⚠️ 免责声明

- 本工具仅用于技术学习和研究
- 请遵守相关平台的使用条款
- 不得用于商业用途
- 使用本工具产生的任何后果由使用者自行承担

