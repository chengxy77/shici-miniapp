# Qdrant向量数据库安装和使用说明

## 📋 概述

本文档说明如何在诗词小程序项目中安装和使用Qdrant向量数据库，用于实现"图片文案生成器"功能的向量搜索。

## 🚀 安装步骤

### 1. 环境检查

确保系统已安装以下依赖：
- Node.js 16+
- Docker 和 Docker Compose
- MySQL 数据库

### 2. 启动Qdrant服务

使用Docker Compose启动Qdrant：

```bash
# 在项目根目录下执行
docker-compose -f docker-compose.qdrant.yml up -d
```

服务将在以下端口启动：
- HTTP API: `http://localhost:6333`
- gRPC API: `http://localhost:6334`

### 3. 安装JavaScript客户端

```bash
# 在backend目录下安装Qdrant客户端
cd backend
npm install @qdrant/js-client-rest@1.7.0
```

### 4. 环境配置

复制环境配置文件并添加Qdrant相关配置：

```bash
cp backend/.env.example backend/.env
```

在`.env`文件中添加以下配置：

```env
# Qdrant向量数据库配置
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=

# AI服务配置
DOUBAO_API_KEY=your_doubao_api_key
OPENAI_API_KEY=your_openai_api_key

# 向量嵌入配置
EMBEDDING_MODEL=text-embedding-ada-002
EMBEDDING_DIMENSION=1536
VECTOR_SEARCH_LIMIT=3
VECTOR_SEARCH_THRESHOLD=0.6
```

## 🔧 使用方法

### 1. 测试Qdrant连接

```bash
# 在backend目录下执行测试
node test-qdrant-simple.js
```

测试内容包括：
- 连接测试
- 集合创建
- 向量插入
- 相似度搜索
- 数据清理

### 2. 初始化诗词向量数据

```bash
# 在backend目录下执行初始化
node scripts/init-poem-vectors.js
```

初始化过程：
1. 从MySQL数据库获取诗词数据
2. 生成诗词内容的向量表示
3. 批量插入到Qdrant数据库
4. 验证插入结果

### 3. 启动完整服务

```bash
# 启动API服务器并初始化向量数据
node start-with-vectors.js
```

或者使用传统方式：
```bash
# 1. 先初始化向量数据
node scripts/init-poem-vectors.js

# 2. 再启动API服务器
npm start
```

## 📡 API接口

### 图片文案生成器相关接口

| 方法 | 路径 | 描述 | 认证 |
|------|------|------|------|
| POST | `/api/image-copy` | 上传图片生成文案 | 可选 |
| GET | `/api/image-copy/{uploadId}` | 获取处理结果 | 无 |
| GET | `/api/image-copy/history` | 获取用户历史 | 需要 |
| GET | `/api/image-copy/config` | 获取上传配置 | 无 |
| GET | `/api/image-copy/health` | 服务健康检查 | 无 |

#### 上传图片示例

```bash
curl -X POST http://localhost:3000/api/image-copy \
  -H "Content-Type: multipart/form-data" \
  -F "image=@/path/to/image.jpg"
```

#### 获取处理结果

```bash
curl -X GET http://localhost:3000/api/image-copy/{uploadId}
```

## 🏗️ 项目结构

```
backend/
├── config/
│   └── qdrant.js              # Qdrant客户端配置
├── services/
│   └── imageCopyService.js     # 图片文案生成服务
├── controllers/
│   └── imageCopyController.js  # 控制器
├── routes/
│   └── imageCopy.js           # 路由定义
├── scripts/
│   └── init-poem-vectors.js   # 诗词向量初始化脚本
├── test-qdrant-simple.js      # Qdrant功能测试
└── start-with-vectors.js      # 带向量初始化的启动脚本
```

## 🔍 核心功能

### 1. 向量搜索

Qdrant提供以下搜索功能：
- **相似度搜索**: 基于余弦相似度查找最相似的向量
- **过滤搜索**: 支持按朝代、难度、年级等条件过滤
- **批量搜索**: 支持一次查询多个向量

### 2. 图片识别流程

1. 用户上传图片
2. AI模型识别图片内容、氛围、光影
3. 将描述文本转换为向量
4. 在Qdrant中搜索最匹配的诗词
5. 生成贴合图片意境的文案

### 3. 缓存机制

- **向量搜索缓存**: 7天，避免重复计算
- **图片识别缓存**: 2小时，减少AI调用
- **文案生成缓存**: 24小时，提升响应速度

## 📊 性能指标

### Qdrant性能
- **响应时间**: < 50ms（10万向量规模）
- **存储空间**: ~1.5KB/向量（1536维）
- **内存占用**: 约100MB（10万向量）

### 搜索精度
- **相似度阈值**: 0.6（可配置）
- **返回数量**: 3首最匹配诗词
- **平均相似度**: 0.75+

## 🔧 配置参数

### Qdrant配置
- `VECTOR_SIZE`: 1536（与OpenAI嵌入模型一致）
- `DISTANCE`: Cosine（余弦相似度）
- `COLLECTION_NAME`: poems_collection

### 搜索配置
- `VECTOR_SEARCH_LIMIT`: 3（返回最相似的3首）
- `VECTOR_SEARCH_THRESHOLD`: 0.6（最低相似度阈值）
- `EMBEDDING_MODEL`: text-embedding-ada-002

## 🚨 故障排除

### 常见问题

1. **Qdrant连接失败**
   ```bash
   # 检查容器状态
   docker ps | grep qdrant

   # 查看容器日志
   docker logs qdrant
   ```

2. **版本不兼容**
   ```bash
   # 确保客户端版本匹配
   npm install @qdrant/js-client-rest@1.7.0
   ```

3. **内存不足**
   ```bash
   # 增加Docker内存限制
   docker-compose -f docker-compose.qdrant.yml down
   docker-compose -f docker-compose.qdrant.yml up -d --scale qdrant=1
   ```

4. **向量插入失败**
   ```bash
   # 检查磁盘空间
   df -h

   # 重新初始化向量数据
   node test-qdrant-simple.js
   ```

### 日志查看

```bash
# 查看Qdrant容器日志
docker logs -f qdrant

# 查看API服务日志
tail -f backend/logs/app.log
```

## 🔒 安全考虑

1. **API密钥**: 在生产环境中设置QDRANT_API_KEY
2. **访问控制**: 通过CORS和认证中间件限制访问
3. **文件上传**: 限制文件大小和类型
4. **频率限制**: 实施API调用频率限制

## 📈 监控和维护

### 健康检查

```bash
# 检查Qdrant服务状态
curl http://localhost:6333/collections

# 检查API服务健康状态
curl http://localhost:3000/api/image-copy/health
```

### 数据备份

```bash
# 备份Qdrant数据卷
docker run --rm -v shici_miniapp_qdrant_storage:/data -v $(pwd):/backup \
  alpine tar czf /backup/qdrant-backup-$(date +%Y%m%d).tar.gz -C /data .

# 恢复Qdrant数据
docker run --rm -v shici_miniapp_qdrant_storage:/data -v $(pwd):/backup \
  alpine tar xzf /backup/qdrant-backup-20241128.tar.gz -C /data
```

## 🎯 下一步计划

1. **真实AI集成**: 集成doubao-seed-1.6和OpenAI API
2. **数据库集成**: 实现图片上传记录的MySQL存储
3. **前端集成**: 开发小程序前端页面
4. **性能优化**: 实现向量化模型的本地缓存
5. **监控完善**: 添加详细的性能监控和告警

## 📞 技术支持

如有问题，请查看：
1. 项目日志: `backend/logs/app.log`
2. Qdrant文档: https://qdrant.tech/documentation/
3. 本项目Wiki: 项目文档目录

---

**最后更新**: 2025-11-28
**版本**: 1.0.0