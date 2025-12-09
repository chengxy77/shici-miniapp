# 诗词学堂小程序部署指南

本文档介绍如何将诗词学堂微信小程序后端服务部署到Ubuntu 24.04云服务器上。

## 部署架构

- **域名**: shiyang.site
- **后端服务**: Node.js Express API
- **数据库**: MySQL 8.0
- **缓存**: Redis 6
- **向量数据库**: Qdrant
- **反向代理**: Nginx (SSL/TLS)
- **容器化**: Docker + Docker Compose

## 系统要求

### 云服务器配置
- **操作系统**: Ubuntu 24.04 LTS
- **内存**: 最低2GB，推荐4GB
- **存储**: 最低20GB，推荐50GB
- **网络**: 公网IP，80/443端口开放
- **域名**: 已解析到服务器IP

### 本地开发环境
- **操作系统**: Windows 11
- **工具**: PowerShell 5.1+, SSH客户端

## 部署步骤

### 方法一：自动部署（推荐）

#### 1. 环境配置

1. 配置生产环境变量：
```bash
# 复制环境变量模板
cp .env.example .env.production

# 编辑生产环境配置
notepad .env.production  # Windows
# 或
nano .env.production     # Linux
```

2. **必须配置的环境变量**：
```bash
# 数据库密码（请使用强密码）
DB_PASSWORD=your_secure_db_password_here
MYSQL_ROOT_PASSWORD=your_secure_mysql_root_password

# JWT密钥（最少32位随机字符串）
JWT_SECRET=your_32_character_super_secret_key_minimum_length

# 微信小程序配置
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret

# AI服务配置
DOUBAO_API_KEY=your_doubao_api_key
OPENAI_API_KEY=your_openai_api_key
```

#### 2. Windows本地部署

在Windows PowerShell中执行：

```powershell
# 执行部署脚本
.\deploy.ps1 -ServerIP "YOUR_SERVER_IP" -SSHUser "root"

# 示例
.\deploy.ps1 -ServerIP "123.456.789.0" -SSHUser "root"
```

#### 3. 服务器端部署

直接在Ubuntu服务器上执行：

```bash
# 下载项目（如果未上传）
git clone <your-repo-url> shici-miniapp
cd shici-miniapp

# 执行部署脚本
chmod +x deploy.sh
sudo ./deploy.sh
```

### 方法二：手动部署

#### 1. 服务器准备

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# 安装Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 安装Certbot
sudo apt install -y certbot python3-certbot-nginx
```

#### 2. 项目部署

```bash
# 创建项目目录
sudo mkdir -p /opt/shici-miniapp
cd /opt/shici-miniapp

# 上传项目文件（使用scp或git）
# scp -r ./shici-miniapp/* root@your-server:/opt/shici-miniapp/

# 配置环境变量
sudo cp .env.production .env
sudo chmod 600 .env

# 创建必要目录
sudo mkdir -p nginx/ssl backend/logs backend/uploads mysql/conf.d

# 获取SSL证书
sudo certbot certonly --nginx -d shiyang.site -d www.shiyang.site

# 复制SSL证书
sudo cp /etc/letsencrypt/live/shiyang.site/fullchain.pem nginx/ssl/
sudo cp /etc/letsencrypt/live/shiyang.site/privkey.pem nginx/ssl/

# 启动服务
sudo docker-compose up -d

# 初始化数据库
sudo docker-compose exec api npm run init-db
```

## 服务管理

### 常用命令

```bash
# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f [service_name]

# 重启服务
docker-compose restart [service_name]

# 停止所有服务
docker-compose down

# 更新服务
docker-compose pull
docker-compose up -d --force-recreate
```

### 单独管理服务

```bash
# 后端API
docker-compose restart api
docker-compose logs -f api

# MySQL数据库
docker-compose restart mysql
docker-compose exec mysql mysql -u root -p

# Redis缓存
docker-compose restart redis
docker-compose exec redis redis-cli

# Qdrant向量数据库
docker-compose restart qdrant
curl http://localhost:6333/collections

# Nginx代理
docker-compose restart nginx
docker-compose logs -f nginx
```

## 监控和维护

### 日志查看

```bash
# 应用日志
tail -f /opt/shici-miniapp/backend/logs/app.log

# Nginx日志
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# 系统日志
journalctl -u docker -f
```

### 数据备份

```bash
# MySQL备份
docker-compose exec mysql mysqldump -u root -p poetry > backup_$(date +%Y%m%d).sql

# 恢复MySQL
docker-compose exec -i mysql mysql -u root -p poetry < backup_20231201.sql

# Qdrant数据备份
sudo tar -czf qdrant_backup_$(date +%Y%m%d).tar.gz /var/lib/docker/volumes/shici-miniapp_qdrant_data/
```

### SSL证书续期

```bash
# 手动续期
sudo certbot renew

# 自动续期（已配置cron）
crontab -l
# 显示: 0 12 * * * /usr/bin/certbot renew --quiet
```

## 性能优化

### 数据库优化

编辑 `mysql/conf.d/my.cnf`:
```ini
[mysqld]
innodb_buffer_pool_size = 1G
max_connections = 200
query_cache_size = 64M
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
```

### Redis优化

编辑 `redis/redis.conf`:
```conf
maxmemory 512mb
maxmemory-policy allkeys-lru
save 900 1
save 300 10
save 60 10000
```

### Nginx优化

在 `nginx/nginx.conf` 中添加：
```nginx
worker_processes auto;
worker_connections 1024;

gzip on;
gzip_types text/plain text/css application/json application/javascript;

client_max_body_size 10M;
```

## 故障排除

### 常见问题

1. **服务无法启动**
```bash
# 检查端口占用
sudo netstat -tulpn | grep :80
sudo netstat -tulpn | grep :443

# 检查Docker状态
sudo systemctl status docker

# 查看容器日志
docker-compose logs
```

2. **数据库连接失败**
```bash
# 检查MySQL容器
docker-compose exec mysql mysql -u root -p

# 检查网络连接
docker-compose exec api ping mysql
```

3. **SSL证书问题**
```bash
# 检查证书状态
sudo certbot certificates

# 手动重新获取证书
sudo certbot delete --cert-name shiyang.site
sudo certbot certonly --nginx -d shiyang.site
```

4. **域名解析问题**
```bash
# 检查DNS解析
nslookup shiyang.site
dig shiyang.site

# 检查本地hosts（测试用）
echo "YOUR_SERVER_IP shiyang.site" >> /etc/hosts
```

### 性能监控

```bash
# 系统资源监控
htop
df -h
free -h

# Docker资源监控
docker stats

# 服务健康检查
curl https://shiyang.site/health
curl https://shiyang.site/api/users/status
```

## 安全配置

### 防火墙设置

```bash
# 查看防火墙状态
sudo ufw status

# 允许必要端口
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS

# 禁用不必要端口
sudo ufw deny 3306/tcp  # MySQL
sudo ufw deny 6379/tcp  # Redis
sudo ufw deny 6333/tcp  # Qdrant
```

### 定期更新

```bash
# 系统更新
sudo apt update && sudo apt upgrade -y

# Docker更新
sudo apt update
sudo apt install docker-ce docker-ce-cli containerd.io docker-compose-plugin

# 应用更新
cd /opt/shici-miniapp
git pull
docker-compose build
docker-compose up -d
```

## 联系支持

如遇到部署问题，请联系：
- 技术支持邮箱: support@shiyang.site
- 项目文档: https://docs.shiyang.site

---

**注意**: 部署前请确保所有配置文件中的密码和密钥都已替换为生产环境的实际值。