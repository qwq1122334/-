#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
创建TabBar占位图标文件
"""
import os
from PIL import Image, ImageDraw, ImageFont

# 创建目录
os.makedirs('images/tabbar', exist_ok=True)

# 图标配置
icons = [
    {'name': 'home', 'text': '首页', 'color': '#999999', 'active_color': '#667eea'},
    {'name': 'notice', 'text': '通知', 'color': '#999999', 'active_color': '#667eea'},
    {'name': 'health', 'text': '健康', 'color': '#999999', 'active_color': '#667eea'},
    {'name': 'settings', 'text': '设置', 'color': '#999999', 'active_color': '#667eea'},
]

size = (81, 81)

def hex_to_rgb(hex_color):
    """将十六进制颜色转换为RGB"""
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))

def create_icon(name, text, color):
    """创建图标"""
    # 创建透明背景的图片
    img = Image.new('RGBA', size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制圆形背景
    margin = 5
    draw.ellipse([margin, margin, size[0]-margin, size[1]-margin], 
                 fill=hex_to_rgb(color) + (255,))
    
    # 尝试使用字体，如果失败则使用默认字体
    try:
        # Windows系统字体
        font = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 20)
    except:
        try:
            font = ImageFont.truetype("C:/Windows/Fonts/simhei.ttf", 20)
        except:
            font = ImageFont.load_default()
    
    # 计算文字位置（居中）
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    position = ((size[0] - text_width) // 2, (size[1] - text_height) // 2)
    
    # 绘制文字（白色）
    draw.text(position, text, fill=(255, 255, 255, 255), font=font)
    
    # 保存图片
    filepath = f'images/tabbar/{name}.png'
    img.save(filepath, 'PNG')
    print(f'✓ 已创建: {filepath}')

# 创建所有图标
print('正在创建TabBar图标文件...\n')
for icon in icons:
    # 创建未选中状态的图标
    create_icon(icon['name'], icon['text'], icon['color'])
    # 创建选中状态的图标
    create_icon(f"{icon['name']}-active", icon['text'], icon['active_color'])

print('\n✅ 所有图标文件创建完成！')
print('现在可以在微信开发者工具中重新编译运行了。')

