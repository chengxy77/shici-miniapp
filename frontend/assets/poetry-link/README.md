# 诗词接龙游戏资源文件

## 目录结构

```
assets/poetry-link/
├── images/
│   ├── background.jpg      # 游戏背景图
│   ├── card-default.png    # 默认卡片
│   ├── card-selected.png   # 选中卡片
│   ├── success.png         # 成功提示图
│   └── error.png           # 错误提示图
├── sounds/
│   ├── success.mp3         # 成功音效
│   ├── error.mp3           # 错误音效
│   ├── click.mp3           # 点击音效
│   ├── hint.mp3            # 提示音效
│   └── background.mp3      # 背景音乐
└── icons/
    ├── hint.png            # 提示图标
    ├── history.png         # 历史图标
    ├── pause.png           # 暂停图标
    └── star.png            # 星级图标
```

## 资源说明

### 图片资源
- 游戏背景：古风水墨风格，含方格纹理
- 卡片图片：圆角设计，不同难度不同颜色
- 提示图标：用于游戏中的提示功能

### 音频资源
- 背景音乐：轻柔古风音乐，可循环播放
- 音效：操作反馈音效，增强游戏体验

## 使用说明

所有资源文件都应该通过相对路径引用，例如：
```javascript
// 在 WXML 中引用图片
<image src="/assets/poetry-link/images/background.jpg" />

// 在 JS 中引用音频
const audioUrl = '/assets/poetry-link/sounds/success.mp3';
```

## 注意事项

1. 所有资源文件都应该放在对应的游戏专属目录下
2. 不要与其他游戏共享资源文件
3. 图片建议使用 WebP 格式以减小文件大小
4. 音频文件建议使用 MP3 格式，文件大小控制在 100KB 以内