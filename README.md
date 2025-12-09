# 诗词学堂微信小程序

<div align="center">

![诗词学堂](https://img.shields.io/badge/诗词学堂-古诗词学习-blue)
![微信小程序](https://img.shields.io/badge/平台-微信小程序-green)
![Node.js](https://img.shields.io/badge/后端-Node.js-yellow)
![MySQL](https://img.shields.io/badge/数据库-MySQL-orange)
![Redis](https://img.shields.io/badge/缓存-Redis-red)

**专为6-12岁儿童设计的古诗词学习微信小程序**

通过"理解+趣味+引导"的教学理念，将传统死记硬背转化为有趣的探索之旅，让孩子在快乐中学习古诗词。

[🚀 快速开始](#-快速开始) • [📚 功能特色](#-功能特色) • [🛠️ 技术栈](#️-技术栈) • [📖 详细文档](#-详细文档)

</div>

---

## 🌟 项目特色

### 🎯 **核心理念**
- **理解优先** - 注重诗词意境理解，而非死记硬背
- **趣味学习** - 游戏化互动，激发学习兴趣
- **循序渐进** - 五步学习法，科学掌握诗词

### 📱 **微信生态整合**
- 🚀 一键微信登录，无需额外注册
- 💬 学习成果分享到朋友圈/微信群
- 🏠 家庭学习排行榜，亲子互动
- 🔔 智能学习提醒，培养良好习惯

### 🎮 **丰富的学习形式**
- **分步学习法** - 听诵→理解→跟读→背诵→完成
- **趣味游戏** - 飞花令、连连看、填字游戏
- **AI辅导** - 儿童化语言讲解，生动有趣
- **离线学习** - 支持下载，无网络也能学习

### 👨‍👩‍👧‍👦 **家长监督功能**
- 📊 详细学习数据报告
- 🎯 个性化学习目标设置
- ⏰ 学习时间控制
- 📈 学习进度实时跟踪

### 🏆 **完善激励体系**
- 🎖️ 多层次成就勋章系统
- 💎 积分兑换虚拟奖励
- 📊 好友排行榜竞争
- 🎁 每日任务挑战

## 🛠️ 技术栈

### 🏗️ **后端技术栈**
| 技术 | 版本 | 说明 |
|------|------|------|
| **Node.js** | ≥ 16.0.0 | 运行环境 |
| **Express** | ^4.18.2 | Web框架 |
| **MySQL** | ≥ 8.0 | 主数据库 |
| **Redis** | ≥ 6.0 | 缓存和会话存储 |
| **JWT** | ^9.0.1 | 身份认证 |
| **Winston** | ^3.10.0 | 日志管理 |
| **Joi** | ^17.9.2 | 参数校验 |
| **Bcryptjs** | ^2.4.3 | 密码加密 |
| **Helmet** | ^7.0.0 | 安全防护 |

### 📱 **前端技术栈**
| 技术 | 说明 |
|------|------|
| **微信小程序原生框架** | 官方框架，性能最佳 |
| **WXML/WXSS** | 标记语言和样式 |
| **JavaScript ES6+** | 编程语言 |
| **微信API** | 登录、支付、分享等 |
| **组件化开发** | 可复用组件架构 |

### 🔧 **开发工具**
- **微信开发者工具** - 小程序开发和调试
- **VS Code** - 代码编辑器
- **Git** - 版本控制
- **Docker** - 容器化部署
- **Postman** - API测试

### 🏛️ **架构设计**
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  微信小程序端    │    │   Node.js API   │    │   数据存储层     │
│                 │    │                 │    │                 │
│ • 用户界面       │◄──►│ • RESTful API   │◄──►│ • MySQL 8.0     │
│ • 业务逻辑       │    │ • JWT认证       │    │ • Redis缓存     │
│ • 本地缓存       │    │ • 参数校验       │    │ • 文件存储       │
│ • 微信API集成    │    │ • 错误处理       │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📋 核心功能模块

### 🎓 **学习系统**
- [x] **五步学习法** - 科学的学习流程设计
- [x] **分步引导** - 逐步掌握，降低学习难度
- [x] **智能复习** - 基于遗忘曲线的复习提醒
- [x] **学习进度** - 实时记录学习状态

### 📖 **诗词内容**
- [x] **分级内容** - 按小学1-6年级分级
- [x] **拼音标注** - 可开关的拼音显示
- [x] **专业朗诵** - 标准普通话朗读音频
- [x] **详细解析** - 字词注释、白话译文、意境赏析
- [x] **智能推荐** - 个性化诗词推荐

### 🎮 **游戏化学习**
- [x] **飞花令** - 诗词接龙游戏
- [x] **连连看** - 诗句与意境配对
- [x] **填字游戏** - 关键字词填空测试
- [x] **积分系统** - 完成任务获得积分奖励
- [x] **成就勋章** - 多层次成就体系

### 👪 **家长功能**
- [x] **学习报告** - 详细的学习数据分析
- [x] **目标设置** - 个性化学习目标制定
- [x] **时间管理** - 学习时长控制
- [x] **家庭排行** - 亲子学习排行榜

### 🔄 **社交分享**
- [x] **微信分享** - 学习成果分享
- [x] **好友互动** - 点赞、评论功能
- [x] **排行榜** - 全区、好友排行榜
- [x] **每日推荐** - 精选诗词推送

## 📁 项目结构

```
shici-miniapp/
├── backend/                 # 后端API服务
│   ├── app.js               # 应用入口文件
│   ├── package.json         # 依赖配置
│   ├── package-lock.json    # 依赖锁定文件
│   ├── Dockerfile           # Docker构建文件
│   ├── .env.example         # 环境变量示例
│   ├── uploads/             # 文件上传目录
│   ├── logs/                # 日志文件目录
│   ├── config/              # 配置文件目录
│   │   ├── database.js      # 数据库配置
│   │   ├── jwt.js           # JWT配置
│   │   └── index.js         # 配置入口
│   ├── controllers/         # 控制器层
│   │   ├── authController.js
│   │   ├── poemController.js
│   │   ├── userController.js
│   │   ├── learningController.js
│   │   └── index.js
│   ├── middleware/          # 中间件目录
│   │   ├── auth.js          # 认证中间件
│   │   ├── rateLimit.js     # 限流中间件
│   │   ├── validator.js     # 参数校验中间件
│   │   ├── errorHandler.js  # 错误处理中间件
│   │   └── index.js
│   ├── models/              # 数据模型层
│   │   ├── User.js          # 用户模型
│   │   ├── Poem.js          # 诗词模型
│   │   ├── LearningRecord.js # 学习记录模型
│   │   └── index.js
│   ├── routes/              # 路由定义
│   │   ├── auth.js          # 认证路由
│   │   ├── poems.js         # 诗词路由
│   │   ├── users.js         # 用户路由
│   │   ├── learning.js      # 学习路由
│   │   └── index.js
│   ├── services/            # 业务服务层
│   │   ├── authService.js   # 认证服务
│   │   ├── userService.js   # 用户服务
│   │   ├── poemService.js   # 诗词服务
│   │   └── index.js
│   └── config/env/          # 环境变量配置
│       ├── development.js   # 开发环境配置
│       ├── production.js    # 生产环境配置
│       └── test.js          # 测试环境配置
├── frontend/                # 微信小程序前端
│   ├── pages/               # 页面文件
│   │   ├── index/           # 首页
│   │   ├── poem/            # 诗词相关页面
│   │   ├── game/            # 游戏相关页面
│   │   ├── user/            # 用户相关页面
│   │   ├── parent/          # 家长相关页面
│   │   └── common/          # 通用页面
│   ├── utils/               # 工具函数
│   │   ├── api.js           # API接口封装
│   │   ├── auth.js          # 认证工具
│   │   └── mockData.js      # 模拟数据
│   ├── images/              # 图片资源
│   ├── app.js               # 小程序入口文件
│   ├── app.json             # 全局配置文件
│   ├── app.wxss             # 全局样式文件
│   ├── project.config.json  # 项目配置文件
│   └── sitemap.json         # 站点地图配置
├── nginx/                   # Nginx配置
│   ├── nginx.conf           # 主配置文件
│   ├── conf.d/              # 站点配置目录
│   └── ssl/                 # SSL证书目录
├── mysql/                   # MySQL配置
│   └── conf.d/              # 数据库配置目录
├── redis/                   # Redis配置
│   └── redis.conf           # Redis配置文件
├── docker-compose.yml       # Docker编排文件
├── start.sh                 # Linux启动脚本
├── start.bat                # Windows启动脚本
├── xuqiu.md                 # 项目需求文档
└── README.md                # 项目说明文档
```

## 快速开始

### 🚀 一键启动（推荐）

**使用Docker快速启动完整环境**：
```bash
# 1. 克隆项目
git clone https://github.com/your-org/shici-miniapp.git
cd shici-miniapp

# 2. 一键启动（包含所有服务）
chmod +x start.sh
./start.sh

# Windows用户使用
start.bat
```

### 📋 环境要求

#### Docker部署（推荐）
- Docker 20.10+
- Docker Compose 2.0+
- 至少2GB内存
- 微信开发者工具

#### 本地开发
- Node.js >= 16.0.0
- MySQL >= 8.0
- Redis >= 5.0
- 微信开发者工具

### 🐳 Docker快速部署

```bash
# 启动所有服务（API + MySQL + Redis + Nginx）
docker-compose up -d

# 查看服务状态
docker-compose ps

# 停止所有服务
docker-compose down
```

### 💻 本地开发部署

#### 1. 数据库准备

```sql
-- 创建数据库
CREATE DATABASE poetry DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 导入数据库结构
-- 使用提供的 poetry_db.sql 文件
```

#### 2. 后端部署

```bash
# 进入后端目录
cd backend

# 安装依赖
npm install

# 复制环境配置
cp .env.example .env

# 编辑环境配置
# 填写数据库连接信息、微信小程序配置等

# 启动服务（开发模式）
npm run dev

# 或启动服务（生产模式）
npm start
```

#### 3. 小程序部署

**方式一：直接运行**
1. **打开微信开发者工具**
2. **导入项目** - 选择 `frontend` 目录
3. **配置AppID** - 在 `project.config.json` 中填入你的小程序AppID
4. **配置API地址** - 修改 `app.js` 中的 `baseUrl`
5. **预览调试**

**方式二：使用模拟数据（无需后端）**
1. 直接在微信开发者工具中导入 `frontend` 目录
2. 小程序会自动使用内置的模拟数据
3. 所有功能都可以正常体验和测试

### ⚙️ 环境配置文件

创建 `.env` 文件：
```bash
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=poetry
DB_USER=root
DB_PASSWORD=your_password

# Redis配置
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT配置
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d

# 微信小程序配置
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret

# 服务配置
NODE_ENV=development
PORT=3000
```

## 配置说明

### 后端环境变量

```bash
# 服务器配置
PORT=3000
NODE_ENV=production

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=poetry
DB_USER=root
DB_PASSWORD=your_password

# Redis配置
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT配置
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d

# 微信小程序配置
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret
```

### 小程序配置

```javascript
// app.js 中的配置
globalData: {
  baseUrl: 'http://localhost:3000/api', // 开发环境
  // baseUrl: 'https://api.shici.minapp.com/api', // 生产环境
}
```

## API文档

### 认证相关

```
POST /api/auth/login          # 微信登录
GET  /api/auth/user           # 获取用户信息
POST /api/auth/bind-phone     # 绑定手机号
```

### 诗词相关

```
GET  /api/poems               # 获取诗词列表
GET  /api/poems/:id           # 获取诗词详情
GET  /api/poems/daily/recommend  # 每日推荐
GET  /api/poems/search/list   # 搜索诗词
POST /api/poems/favorite     # 收藏操作
```

### 学习相关

```
POST /api/learning/start      # 开始学习
PUT  /api/learning/progress   # 更新进度
GET  /api/learning/stats      # 学习统计
GET  /api/learning/history    # 学习历史
```

### 家长相关

```
GET  /api/parents/children    # 获取孩子列表
POST /api/parents/children    # 创建孩子账号
GET  /api/parents/report/:id  # 学习报告
```

## 部署指南

### Docker部署（推荐）

🐳 **完整的容器化部署方案，包含以下服务**：
- **API服务** (Node.js + Express)
- **MySQL数据库** (8.0)
- **Redis缓存** (6-alpine)
- **Nginx反向代理** (Alpine)

#### 📋 部署前准备

1. **系统要求**
   - Docker 20.10+
   - Docker Compose 2.0+
   - 至少2GB内存
   - 至少5GB磁盘空间

2. **获取诗词数据**
   ```bash
   # 如果有chinese-poetry-data，请确保在上级目录
   # 或者准备poetry_db.sql数据库文件
   ```

3. **创建环境配置文件**
   ```bash
   # 在项目根目录创建 .env 文件
   cp .env.example .env
   # 编辑 .env 文件，填写必要的配置信息
   ```

#### 🚀 详细部署步骤

**步骤1：克隆项目**
```bash
git clone https://github.com/your-org/shici-miniapp.git
cd shici-miniapp
```

**步骤2：配置环境变量**
```bash
# 创建并编辑环境配置文件
cat > .env << EOF
# 数据库配置
DB_PASSWORD=your_secure_password

# JWT密钥
JWT_SECRET=your_jwt_secret_key_please_change_this

# 微信小程序配置（可选，部署后填写）
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret

# 其他配置
NODE_ENV=production
PORT=3000
EOF
```

**步骤3：准备数据库文件**
```bash
# 如果有诗词数据文件，将其放置在正确位置
# 创建目录（如果不存在）
mkdir -p ../chinese-poetry-data

# 将poetry_db.sql文件复制到指定位置
# cp /path/to/poetry_db.sql ../chinese-poetry-data/
```

**步骤4：启动服务**
```bash
# 构建并启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志（如果有问题）
docker-compose logs -f
```

**步骤5：验证部署**
```bash
# 检查API服务
curl http://localhost:3000/health

# 检查数据库连接
docker exec shici-mysql mysql -u root -p -e "SHOW DATABASES;"

# 检查Redis连接
docker exec shici-redis redis-cli ping
```

#### 🔧 服务管理命令

```bash
# 启动所有服务
docker-compose up -d

# 停止所有服务
docker-compose down

# 重启指定服务
docker-compose restart api

# 查看日志
docker-compose logs -f [service_name]

# 进入容器
docker exec -it shici-api sh
docker exec -it shici-mysql mysql -u root -p
docker exec -it shici-redis redis-cli

# 更新服务（重新构建镜像）
docker-compose up -d --build
```

#### 📁 目录映射说明

| 宿主机路径 | 容器路径 | 说明 |
|-----------|---------|------|
| `./backend/logs` | `/app/logs` | 应用日志 |
| `./backend/uploads` | `/app/uploads` | 文件上传目录 |
| `./mysql/conf.d` | `/etc/mysql/conf.d` | MySQL配置 |
| `./redis/redis.conf` | `/usr/local/etc/redis/redis.conf` | Redis配置 |
| `./nginx/conf.d` | `/etc/nginx/conf.d` | Nginx站点配置 |
| `./nginx/ssl` | `/etc/nginx/ssl` | SSL证书 |

#### 🌐 访问地址

部署成功后，各服务的访问地址：

- **API服务**: http://localhost:3000
- **API文档**: http://localhost:3000/api-docs
- **健康检查**: http://localhost:3000/health
- **MySQL**: localhost:3306
- **Redis**: localhost:6379
- **Nginx**: http://localhost (80端口)

#### 🔒 生产环境配置

**启用HTTPS**：
```bash
# 1. 将SSL证书放置在 nginx/ssl/ 目录
mkdir -p nginx/ssl
cp your-cert.pem nginx/ssl/
cp your-key.pem nginx/ssl/

# 2. 修改 nginx/conf.d/default.conf 配置HTTPS
# 3. 重启nginx服务
docker-compose restart nginx
```

**数据库安全配置**：
```bash
# 修改 .env 文件中的数据库密码
# 使用强密码，并定期更换
DB_PASSWORD=your_strong_password_here
```

**日志管理**：
```bash
# 配置日志轮转，防止日志文件过大
# 在 docker-compose.yml 中添加日志配置
logging:
  driver: "json-file"
  options:
    max-size: "10m"
    max-file: "3"
```

#### ⚠️ 故障排查

**常见问题及解决方案**：

1. **服务启动失败**
   ```bash
   # 查看详细日志
   docker-compose logs

   # 检查端口占用
   netstat -tulpn | grep :3000
   ```

2. **数据库连接失败**
   ```bash
   # 检查MySQL容器状态
   docker-compose ps mysql

   # 测试数据库连接
   docker exec shici-mysql mysql -u root -p -e "SELECT 1;"
   ```

3. **Redis连接失败**
   ```bash
   # 检查Redis容器状态
   docker-compose ps redis

   # 测试Redis连接
   docker exec shici-redis redis-cli ping
   ```

4. **内存不足**
   ```bash
   # 清理Docker缓存
   docker system prune -a

   # 限制容器内存使用（在docker-compose.yml中配置）
   deploy:
     resources:
       limits:
         memory: 512M
   ```

### 传统部署

1. **服务器环境**
   - Ubuntu 20.04+ / CentOS 8+
   - Node.js 16+
   - MySQL 8+
   - Redis 6+

2. **使用PM2管理**

```bash
# 安装PM2
npm install -g pm2

# 启动应用
pm2 start src/app.js --name "shici-api"

# 查看状态
pm2 status

# 查看日志
pm2 logs shici-api
```

3. **Nginx反向代理**

```nginx
server {
    listen 80;
    server_name api.shici.minapp.com;

    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 开发指南

### 添加新功能

1. **后端**
   - 在 `models/` 中添加数据模型
   - 在 `controllers/` 中添加控制器
   - 在 `routes/` 中添加路由
   - 在 `app.js` 中注册路由

2. **前端**
   - 在 `pages/` 中添加页面
   - 在 `components/` 中添加组件
   - 在 `app.json` 中注册页面
   - 在 `utils/api.js` 中添加API调用

### 代码规范

- 使用ESLint和Prettier进行代码格式化
- 遵循RESTful API设计原则
- 小程序页面命名采用kebab-case
- 数据库字段命名采用snake_case

## 测试

### 后端测试

```bash
# 运行测试
npm test

# 测试覆盖率
npm run test:coverage
```

### 小程序测试

1. 在微信开发者工具中进行真机调试
2. 测试各种机型和网络环境
3. 关注性能和用户体验

## 监控和日志

### 应用监控

- 使用PM2 Monitor进行进程监控
- 集成APM工具（如New Relic）
- 设置健康检查接口

### 日志管理

- 日志文件位置：`logs/`
- 日志级别：error, warn, info, debug
- 定期清理过期日志文件

## 常见问题

### 1. 数据库连接失败

检查数据库配置和网络连接，确保MySQL服务正常运行。

### 2. Redis连接失败

检查Redis服务状态和配置信息。

### 3. 小程序请求失败

检查API地址配置和网络域名白名单设置。

### 4. 登录失败

确认微信小程序AppID和AppSecret配置正确。

## 贡献指南

1. Fork项目
2. 创建功能分支
3. 提交代码
4. 创建Pull Request

## 许可证

MIT License

## 联系我们

- 项目地址：https://github.com/your-org/shici-miniapp
- 问题反馈：https://github.com/your-org/shici-miniapp/issues
- 邮箱：contact@shici.minapp.com

## 📖 详细文档

### 🔧 **开发规范**
本项目严格遵循《[微信小程序开发规范](./微信小程序开发规范.txt)》，包含：

- ✅ **代码规范** - 统一的命名规范和编码标准
- ✅ **安全规范** - JWT认证、参数校验、SQL注入防护
- ✅ **性能规范** - 分包加载、缓存策略、图片优化
- ✅ **部署规范** - Docker容器化、环境配置、监控日志

### 📚 **相关文档**
- [📋 需求文档](./xuqiu.md) - 详细的功能需求和设计文档
- [🔧 开发规范](./微信小程序开发规范.txt) - 完整的开发规范文档
- [🚀 快速部署](#docker部署推荐) - Docker一键部署指南

### 🎯 **五步学习法详解**
```mermaid
graph LR
    A[听诵学习] --> B[理解记忆]
    B --> C[跟读练习]
    C --> D[背诵测试]
    D --> E[学习完成]

    A1[专业朗诵] --> A
    B1[字词注释] --> B
    B2[白话译文] --> B
    C1[录音对比] --> C
    D1[智能评分] --> D
```

### 🏆 **成就体系**
| 等级 | 勋章名称 | 获得条件 | 积分奖励 |
|------|----------|----------|----------|
| 🌱 **入门** | 诗词萌新 | 掌握10首诗词 | 50积分 |
| 🌿 **进阶** | 诗词达人 | 掌握50首诗词 | 200积分 |
| 🌳 **精通** | 诗词高手 | 掌握100首诗词 | 500积分 |
| 🏅 **坚持** | 学习标兵 | 连续学习30天 | 300积分 |
| 🎖️ **游戏** | 游戏王者 | 游戏得分超过90分 | 100积分 |

### 📊 **数据统计**
- **📈 学习数据** - 学习时长、掌握诗词数量、正确率统计
- **🎮 游戏数据** - 游戏得分、排行榜、成就进度
- **👨‍👩‍👧‍👦 家庭数据** - 亲子学习对比、家庭排行榜
- **📱 使用数据** - 日活、留存、功能使用统计

### 🔒 **安全特性**
- **🛡️ JWT认证** - 安全的用户身份验证
- **🔐 参数校验** - 前后端双重参数验证
- **🚫 SQL注入防护** - 参数化查询防止注入攻击
- **🌐 HTTPS支持** - 生产环境强制HTTPS
- **📝 操作日志** - 完整的用户操作记录

### ⚡ **性能优化**
- **📦 分包加载** - 游戏功能独立分包，减少主包体积
- **🗄️ 缓存策略** - 多层缓存机制，提升响应速度
- **🖼️ 图片懒加载** - 按需加载，减少网络请求
- **🔄 数据预取** - 智能预加载下一步可能需要的数据
- **📱 离线支持** - 关键内容本地缓存，支持离线学习

## 🤝 贡献指南

### 🎯 **贡献方式**
我们欢迎以下形式的贡献：

- 🐛 **Bug修复** - 发现并修复问题
- ✨ **新功能** - 提出并实现新功能
- 📝 **文档改进** - 完善文档和注释
- 🎨 **UI优化** - 改进用户体验
- ⚡ **性能优化** - 提升系统性能

### 📝 **提交规范**
遵循[Conventional Commits](https://www.conventionalcommits.org/)规范：

```
feat(scope): 新增功能
fix(scope): 修复bug
docs(scope): 文档更新
style(scope): 代码格式调整
refactor(scope): 代码重构
test(scope): 添加测试
chore(scope): 构建工具配置修改
```

### 🔄 **开发流程**
1. **Fork** 项目到个人仓库
2. **创建** 功能分支 `git checkout -b feature/amazing-feature`
3. **提交** 代码 `git commit -m 'feat: add amazing feature'`
4. **推送** 分支 `git push origin feature/amazing-feature`
5. **创建** Pull Request

### 📋 **代码审查**
- 代码必须通过ESLint检查
- 新功能需要添加相应的测试用例
- 提交PR前请确保所有测试通过
- 遵循项目的代码规范和最佳实践

## 📞 **联系我们**

### 🏢 **团队信息**
- **项目维护者**: 诗词学堂开发团队
- **技术支持**: support@shici.minapp.com
- **商务合作**: business@shici.minapp.com

### 🔗 **相关链接**
- 🌐 **官方网站**: https://shici.minapp.com
- 📱 **微信小程序**: 搜索"诗词学堂"
- 📖 **在线文档**: https://docs.shici.minapp.com
- 🐛 **问题反馈**: [GitHub Issues](https://github.com/your-org/shici-miniapp/issues)

### 📈 **项目统计**
![GitHub stars](https://img.shields.io/github/stars/your-org/shici-miniapp)
![GitHub forks](https://img.shields.io/github/forks/your-org/shici-miniapp)
![GitHub issues](https://img.shields.io/github/issues/your-org/shici-miniapp)
![GitHub license](https://img.shields.io/github/license/your-org/shici-miniapp)

---

<div align="center">

**🎓 让每个孩子都能爱上古诗词 🎓**

**感谢您选择诗词学堂，让我们一起传承中华文化！**

Made with ❤️ by 诗词学堂开发团队

</div>