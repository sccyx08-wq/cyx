"""
视频去水印后端服务
使用 Flask 框架
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import re
import json
import logging
from urllib.parse import urlparse, parse_qs

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 请求头，模拟浏览器
HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
    'Accept-Encoding': 'gzip, deflate, br',
    'Connection': 'keep-alive',
    'Upgrade-Insecure-Requests': '1',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'none',
    'Cache-Control': 'max-age=0',
    'Referer': 'https://www.douyin.com/'
}


@app.route('/api/health', methods=['GET'])
def health():
    """健康检查接口"""
    return jsonify({
        'status': 'ok',
        'message': '服务正常运行',
        'version': '1.0.0'
    })


@app.route('/api/remove-watermark', methods=['POST'])
def remove_watermark():
    """去除视频水印的主接口"""
    try:
        data = request.json
        if not data:
            return jsonify({
                'success': False,
                'message': '请求数据为空'
            }), 400
        
        url = data.get('url', '').strip()
        platform = data.get('platform', '')
        
        logger.info(f'收到请求 - 平台: {platform}, URL: {url}')
        
        if not url:
            return jsonify({
                'success': False,
                'message': '请提供视频链接'
            }), 400
        
        # 根据平台调用不同的解析方法
        if platform == 'douyin':
            result = parse_douyin(url)
        elif platform == 'kuaishou':
            result = parse_kuaishou(url)
        elif platform == 'huoshan':
            result = parse_huoshan(url)
        elif platform == 'pipixia':
            result = parse_pipixia(url)
        else:
            return jsonify({
                'success': False,
                'message': f'暂不支持 {platform} 平台'
            }), 400
        
        if result['success']:
            logger.info(f'处理成功 - 视频URL: {result.get("videoUrl", "")[:50]}...')
            return jsonify({
                'success': True,
                'message': '处理成功',
                'videoUrl': result['videoUrl'],
                'title': result.get('title', '视频'),
                'thumbnail': result.get('thumbnail', ''),
                'duration': result.get('duration', 0)
            })
        else:
            logger.error(f'处理失败 - {result.get("message", "")}')
            return jsonify({
                'success': False,
                'message': result.get('message', '处理失败')
            }), 500
            
    except Exception as e:
        logger.error(f'服务器错误: {str(e)}', exc_info=True)
        return jsonify({
            'success': False,
            'message': f'服务器错误: {str(e)}'
        }), 500


def parse_douyin(url):
    """
    解析抖音视频
    注意：抖音有反爬虫机制，实际使用时可能需要：
    1. 使用代理IP
    2. 处理验证码
    3. 模拟登录
    4. 使用官方API（如果有）
    """
    try:
        logger.info(f'开始解析抖音视频: {url}')
        
        # 如果是短链接，先获取真实链接
        if 'v.douyin.com' in url:
            logger.info('检测到短链接，获取真实链接...')
            real_url = get_real_url(url)
            if real_url:
                url = real_url
                logger.info(f'真实链接: {url}')
            else:
                return {
                    'success': False,
                    'message': '无法获取真实链接，请检查链接是否正确'
                }
        
        # 提取视频ID
        video_id_match = re.search(r'video/(\d+)', url)
        if not video_id_match:
            return {
                'success': False,
                'message': '无法从链接中提取视频ID'
            }
        
        video_id = video_id_match.group(1)
        logger.info(f'提取到视频ID: {video_id}')
        
        # 方法1：尝试从页面HTML中提取（需要处理反爬虫）
        video_url = extract_from_html(url, video_id)
        if video_url:
            return {
                'success': True,
                'videoUrl': video_url,
                'title': f'抖音视频_{video_id}',
                'thumbnail': ''
            }
        
        # 方法2：使用API（需要token，这里提供框架）
        # video_url = get_video_from_api(video_id)
        
        # 如果都失败，返回提示
        return {
            'success': False,
            'message': '解析失败，可能需要处理反爬虫机制。请参考文档实现具体解析逻辑。'
        }
        
    except Exception as e:
        logger.error(f'解析抖音视频失败: {str(e)}', exc_info=True)
        return {
            'success': False,
            'message': f'解析失败: {str(e)}'
        }


def get_real_url(short_url):
    """获取短链接的真实URL"""
    try:
        response = requests.get(
            short_url,
            headers=HEADERS,
            allow_redirects=False,
            timeout=10
        )
        
        # 获取重定向后的URL
        if response.status_code in [301, 302, 303, 307, 308]:
            real_url = response.headers.get('Location', '')
            return real_url
        
        # 如果直接返回内容，尝试从HTML中提取
        if response.status_code == 200:
            # 尝试从HTML中提取真实链接
            html = response.text
            match = re.search(r'location\.href\s*=\s*["\']([^"\']+)["\']', html)
            if match:
                return match.group(1)
        
        return None
    except Exception as e:
        logger.error(f'获取真实链接失败: {str(e)}')
        return None


def extract_from_html(url, video_id):
    """
    从HTML页面中提取视频链接
    注意：抖音有反爬虫，可能需要：
    1. 使用selenium等工具
    2. 处理JavaScript渲染
    3. 解析加密数据
    """
    try:
        response = requests.get(url, headers=HEADERS, timeout=10)
        if response.status_code != 200:
            return None
        
        html = response.text
        
        # 方法1：尝试从JSON数据中提取
        # 抖音页面通常包含JSON数据
        json_patterns = [
            r'window\._SSR_HYDRATED_DATA\s*=\s*({.+?});',
            r'<script[^>]*>.*?(\{.*?"videoData".*?\}).*?</script>',
        ]
        
        for pattern in json_patterns:
            match = re.search(pattern, html, re.DOTALL)
            if match:
                try:
                    data = json.loads(match.group(1))
                    # 根据实际JSON结构提取视频URL
                    # 这里需要根据抖音的实际数据结构来解析
                    # video_url = data.get('videoData', {}).get('video', {}).get('playAddr', {}).get('urlList', [])
                    pass
                except:
                    continue
        
        # 方法2：直接搜索视频URL模式
        video_patterns = [
            r'https?://[^"\']+\.mp4[^"\']*',
            r'https?://[^"\']+\.m3u8[^"\']*',
            r'"playAddr":"([^"]+)"',
            r'"play_url":"([^"]+)"',
        ]
        
        for pattern in video_patterns:
            matches = re.findall(pattern, html)
            for match in matches:
                if isinstance(match, tuple):
                    match = match[0] if match else ''
                if match and ('mp4' in match or 'm3u8' in match):
                    # 清理URL
                    video_url = match.replace('\\u002F', '/').replace('\\/', '/')
                    if video_url.startswith('http'):
                        logger.info(f'找到视频URL: {video_url[:100]}...')
                        return video_url
        
        return None
        
    except Exception as e:
        logger.error(f'从HTML提取视频失败: {str(e)}')
        return None


def parse_kuaishou(url):
    """解析快手视频"""
    try:
        logger.info(f'开始解析快手视频: {url}')
        
        # 提取视频ID
        video_id_match = re.search(r'short-video/([a-zA-Z0-9]+)', url)
        if not video_id_match:
            return {
                'success': False,
                'message': '无法从链接中提取视频ID'
            }
        
        video_id = video_id_match.group(1)
        
        # 实现快手视频解析逻辑
        # 类似抖音的解析方法
        
        return {
            'success': False,
            'message': '快手解析功能需要根据实际API实现'
        }
        
    except Exception as e:
        logger.error(f'解析快手视频失败: {str(e)}')
        return {
            'success': False,
            'message': f'解析失败: {str(e)}'
        }


def parse_huoshan(url):
    """解析火山小视频"""
    try:
        logger.info(f'开始解析火山视频: {url}')
        
        # 实现火山视频解析逻辑
        return {
            'success': False,
            'message': '火山解析功能需要根据实际API实现'
        }
    except Exception as e:
        logger.error(f'解析火山视频失败: {str(e)}')
        return {
            'success': False,
            'message': f'解析失败: {str(e)}'
        }


def parse_pipixia(url):
    """解析皮皮虾视频"""
    try:
        logger.info(f'开始解析皮皮虾视频: {url}')
        
        # 实现皮皮虾视频解析逻辑
        return {
            'success': False,
            'message': '皮皮虾解析功能需要根据实际API实现'
        }
    except Exception as e:
        logger.error(f'解析皮皮虾视频失败: {str(e)}')
        return {
            'success': False,
            'message': f'解析失败: {str(e)}'
        }


if __name__ == '__main__':
    # 开发环境配置
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True
    )

