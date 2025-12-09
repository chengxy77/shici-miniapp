# 诗词小程序静态资源目录

## 目录结构

```
assets/
├── images/
│   ├── authors/          # 作者头像 (140x140px)
│   │   ├── default-avatar.png
│   │   ├── libai.jpg         # 李白
│   │   ├── dufu.jpg          # 杜甫
│   │   ├── sushi.jpg         # 苏轼
│   │   ├── menghaoran.jpg    # 孟浩然
│   │   ├── wangzhihuan.jpg   # 王之涣
│   │   ├── baijuyi.jpg       # 白居易
│   │   ├── wangwei.jpg       # 王维
│   │   ├── likeshan.jpg      # 李商隐
│   │   └── dumu.jpg          # 杜牧
│   │
│   ├── poems/             # 诗词图片 (400x300px)
│   │   └── jingyesi/        # 静夜思相关图片
│   │       ├── jingyesi_1.jpg
│   │       ├── jingyesi_2.jpg
│   │       └── jingyesi_3.jpg
│   │
│   ├── ui/                # UI相关图标
│   │   └── icons/         # 功能图标 (32x32px)
│   │       ├── heart.png          # 未收藏
│   │       ├── heart-filled.png   # 已收藏
│   │       ├── comment.png        # 评论
│   │       ├── share.png          # 分享
│   │       ├── search.png         # 搜索
│   │       ├── back.png           # 返回
│   │       ├── home.png           # 首页
│   │       ├── user.png           # 用户
│   │       ├── book.png           # 书籍
│   │       ├── game.png           # 游戏
│   │       ├── history.png        # 历史
│   │       ├── star.png           # 星星
│   │       ├── audio-play.png     # 音频播放
│   │       ├── audio-pause.png    # 音频暂停
│   │       ├── like.png           # 点赞
│   │       └── like-filled.png    # 已点赞
│   │
│   ├── dynasties/         # 朝代图标 (60x60px)
│   │   ├── tang.png       # 唐代
│   │   ├── song.png       # 宋代
│   │   ├── yuan.png       # 元代
│   │   ├── ming.png       # 明代
│   │   └── qing.png       # 清代
│   │
│   ├── shares/            # 分享图片 (400x300px)
│   │   ├── share-banner.png        # 首页分享图
│   │   ├── share-poem-detail.png   # 诗词详情分享图
│   │   ├── share-author.png        # 作者详情分享图
│   │   ├── share-poem-list.png     # 诗词列表分享图
│   │   └── share-search.png        # 搜索页面分享图
│   │
│   └── placeholders/      # 占位图片
│       ├── poem-placeholder.jpg    # 诗词占位图 (300x200px)
│       ├── author-placeholder.jpg  # 作者占位图 (140x140px)
│       └── loading.gif             # 加载动画 (50x50px)
```

## 资源设计说明

### 作者头像设计要点
- **风格**：中国传统水墨画风格
- **尺寸**：140x140px，圆形显示
- **背景**：淡雅的宣纸纹理
- **特征**：突出每位诗人的典型特征

### UI图标设计要点
- **风格**：简洁的线条图标
- **尺寸**：32x32px (1x), 支持2x倍图
- **颜色**：主要使用 #667eea (紫色主题)
- **格式**：PNG，支持透明背景

### 诗词图片设计要点
- **风格**：中国山水画意境
- **尺寸**：400x300px
- **构图**：体现诗词的意境和主题
- **色调**：淡雅的水墨色彩

## 待实现的资源文件

当前已创建：
- ✅ /images/authors/default-avatar.png (占位文件)

需要创建的文件（可以用AI生成或设计软件制作）：

1. **作者头像** (9个)：libai.jpg, dufu.jpg, sushi.jpg 等
2. **UI图标** (15个)：heart.png, heart-filled.png 等
3. **诗词图片** (3个)：jingyesi_1.jpg, jingyesi_2.jpg, jingyesi_3.jpg
4. **朝代图标** (5个)：tang.png, song.png 等
5. **分享图片** (5个)：share-banner.png 等
6. **其他占位图** (3个)

## 代码更新要点

将代码中的资源路径从：
- `/images/authors/` → `/assets/images/authors/`
- `/images/` → `/assets/images/`

所有相关的JS文件和WXML文件都需要更新资源引用路径。