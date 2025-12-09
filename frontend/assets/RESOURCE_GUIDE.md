# 诗词小程序静态资源使用指南

## 资源更新完成状态

### ✅ 已完成的资源路径更新

1. **作者头像资源**
   - 路径更新：`/images/authors/` → `/assets/images/authors/`
   - 更新文件：
     - `pages/poem/detail/index.js` - 5个作者头像路径
     - `pages/author/detail/index.js` - 3个作者头像路径
     - `pages/author/detail/index.wxml` - 默认头像路径

2. **诗词图片资源**
   - 路径更新：`/images/poems/` → `/assets/images/poems/`
   - 更新文件：
     - `pages/poem/detail/index.js` - 静夜思相关3张图片

3. **分享图片资源**
   - 路径更新：`/images/share-*.png` → `/assets/images/shares/share-*.png`
   - 更新文件：
     - `pages/index/index.js` - 首页分享图
     - `pages/poem/list/index.js` - 诗词列表分享图
     - `pages/common/search/index.js` - 搜索页面分享图
     - `pages/author/detail/index.js` - 作者详情分享图

4. **UI图标资源**
   - 路径更新：`/images/heart-filled.png` → `/assets/images/ui/icons/heart-filled.png`
   - 更新文件：
     - `pages/index/index.wxml` - 收藏图标

## 📁 资源目录结构

```
frontend/assets/
├── images/
│   ├── authors/              # 作者头像 (140x140px)
│   │   ├── default-avatar.png    # ✅ 已创建 (占位文件)
│   │   ├── libai.jpg             # 📝 需要创建
│   │   ├── dufu.jpg              # 📝 需要创建
│   │   ├── sushi.jpg             # 📝 需要创建
│   │   ├── menghaoran.jpg        # 📝 需要创建
│   │   ├── wangzhihuan.jpg       # 📝 需要创建
│   │   ├── baijuyi.jpg           # 📝 需要创建
│   │   ├── wangwei.jpg           # 📝 需要创建
│   │   ├── likeshan.jpg          # 📝 需要创建
│   │   └── dumu.jpg              # 📝 需要创建
│   │
│   ├── poems/                 # 诗词意境图 (400x300px)
│   │   └── jingyesi/            # 静夜思专题
│   │       ├── jingyesi_1.jpg    # 📝 需要创建
│   │       ├── jingyesi_2.jpg    # 📝 需要创建
│   │       └── jingyesi_3.jpg    # 📝 需要创建
│   │
│   ├── ui/                    # UI图标和按钮
│   │   └── icons/              # 功能图标 (32x32px)
│   │       ├── heart.png            # 📝 需要创建 - 未收藏状态
│   │       ├── heart-filled.png     # 📝 需要创建 - 已收藏状态
│   │       ├── comment.png          # 📝 需要创建 - 评论图标
│   │       ├── share.png            # 📝 需要创建 - 分享图标
│   │       ├── search.png           # 📝 需要创建 - 搜索图标
│   │       ├── back.png             # 📝 需要创建 - 返回图标
│   │       ├── home.png             # 📝 需要创建 - 首页图标
│   │       ├── user.png             # 📝 需要创建 - 用户图标
│   │       ├── book.png             # 📝 需要创建 - 书籍图标
│   │       ├── game.png             # 📝 需要创建 - 游戏图标
│   │       ├── history.png          # 📝 需要创建 - 历史图标
│   │       ├── star.png             # 📝 需要创建 - 星星图标
│   │       ├── audio-play.png       # 📝 需要创建 - 音频播放
│   │       ├── audio-pause.png      # 📝 需要创建 - 音频暂停
│   │       ├── like.png             # 📝 需要创建 - 点赞图标
│   │       └── like-filled.png      # 📝 需要创建 - 已点赞状态
│   │
│   ├── dynasties/             # 朝代图标 (60x60px)
│   │   ├── tang.png              # 📝 需要创建 - 唐代
│   │   ├── song.png              # 📝 需要创建 - 宋代
│   │   ├── yuan.png              # 📝 需要创建 - 元代
│   │   ├── ming.png              # 📝 需要创建 - 明代
│   │   └── qing.png              # 📝 需要创建 - 清代
│   │
│   ├── shares/                # 分享图片 (400x300px)
│   │   ├── share-banner.png        # 📝 需要创建 - 首页分享图
│   │   ├── share-poem-detail.png   # 📝 需要创建 - 诗词详情分享图
│   │   ├── share-author.png        # 📝 需要创建 - 作者详情分享图
│   │   ├── share-poem-list.png     # 📝 需要创建 - 诗词列表分享图
│   │   └── share-search.png        # 📝 需要创建 - 搜索页面分享图
│   │
│   └── placeholders/           # 占位图片
│       ├── poem-placeholder.jpg     # 📝 需要创建 (300x200px)
│       ├── author-placeholder.jpg   # 📝 需要创建 (140x140px)
│       └── loading.gif              # 📝 需要创建 (50x50px)
│
└── icons/                     # 图标字体文件 (可选)
    ├── iconfont.ttf              # 📝 可选的图标字体
    └── iconfont.css              # 📝 图标字体样式
```

## 📋 资源创建优先级

### 🔴 高优先级 (必需)
1. **作者头像** - 当前页面显示需要
   - `libai.jpg`, `dufu.jpg`, `sushi.jpg`, `menghaoran.jpg`, `wangzhihuan.jpg`
   - 尺寸：140x140px，圆形裁剪显示
   - 风格：水墨画风格，淡雅背景

2. **UI图标** - 基础功能需要
   - `heart-filled.png` (已使用)
   - 其他基础图标：comment.png, share.png, search.png等

### 🟡 中优先级 (建议)
1. **诗词意境图** - 用户体验提升
   - 静夜思相关3张图片
   - 尺寸：400x300px
   - 风格：中国山水画意境

2. **分享图片** - 分享功能需要
   - 5张页面分享图
   - 尺寸：400x300px

### 🟢 低优先级 (可选)
1. **朝代图标** - 文化展示
2. **占位图片** - 错误处理
3. **图标字体** - 扩展图标系统

## 🎨 资源设计规范

### 1. 作者头像设计要点
- **尺寸**：140x140px，实际显示为圆形
- **风格**：中国传统水墨画风格
- **背景**：淡雅的宣纸纹理
- **特征**：突出诗人的典型特征和时代特点
- **命名**：使用拼音命名，如 `libai.jpg`

### 2. UI图标设计要点
- **尺寸**：32x32px (1x)，提供64x64px (2x)版本更佳
- **风格**：简洁线条图标，现代扁平化设计
- **颜色**：
  - 默认状态：#666666
  - 激活状态：#667eea (紫色主题)
  - 特殊状态：根据功能定义
- **格式**：PNG格式，支持透明背景
- **命名**：小写英文 + 连字符，如 `heart-filled.png`

### 3. 诗词图片设计要点
- **尺寸**：400x300px (4:3比例)
- **风格**：中国山水画意境
- **内容**：体现诗词的主题和情感
- **色调**：淡雅的水墨色彩
- **命名**：诗词拼音 + 序号，如 `jingyesi_1.jpg`

### 4. 分享图片设计要点
- **尺寸**：400x300px (微信分享推荐尺寸)
- **内容**：页面截图 + 品牌元素
- **文字**：包含应用名称和页面标题
- **品牌色**：使用 #667eea 主色调

## 🔧 代码使用规范

### 1. 资源引用方式
```javascript
// 正确的引用方式
const authorAvatar = '/assets/images/authors/libai.jpg'
const poemImage = '/assets/images/poems/jingyesi/jingyesi_1.jpg'
const iconPath = '/assets/images/ui/icons/heart-filled.png'

// 带默认值的引用
const avatarUrl = author.avatar_url || '/assets/images/authors/default-avatar.png'
```

### 2. 错误处理
```javascript
// 图片加载错误处理
<image
  src="{{item.image_url || '/assets/images/placeholders/poem-placeholder.jpg'}}"
  binderror="onImageError"
  mode="aspectFill"
/>
```

### 3. 尺寸适配
```css
/* 不同设备的尺寸适配 */
.avatar-image {
  width: 140rpx;
  height: 140rpx;
  border-radius: 50%;
}

@media (max-width: 750rpx) {
  .avatar-image {
    width: 120rpx;
    height: 120rpx;
  }
}
```

## 📦 资源压缩建议

1. **图片压缩**：使用 TinyPNG 或类似工具
2. **格式选择**：
   - 照片类：JPG质量85%
   - 图标类：PNG-8 (颜色较少) 或 PNG-24
   - 简单图形：SVG格式更佳
3. **多倍图**：提供2x和3x版本适配高分辨率屏幕
4. **WebP格式**：可考虑使用WebP格式减少文件大小

## ✅ 验证清单

- [x] 资源目录结构已创建
- [x] 代码中的资源路径已更新
- [x] 默认占位图片已创建
- [x] 资源使用文档已编写
- [x] 设计规范已制定
- [ ] 高优先级图片资源需要创建
- [ ] UI图标资源需要创建
- [ ] 资源压缩优化
- [ ] 多倍图适配
- [ ] 加载错误处理测试

## 🚀 下一步行动计划

1. **立即执行**：创建高优先级的作者头像和UI图标
2. **短期内**：完成诗词意境图和分享图片
3. **长期维护**：建立资源管理和更新机制

所有代码引用路径已完成更新，资源目录结构已建立。现在只需要按照设计规范创建具体的图片资源文件即可。