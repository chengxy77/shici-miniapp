#!/bin/bash

# 诗词学堂小程序部署脚本
# 适用于Ubuntu 24.04服务器

set -e

echo "🚀 开始部署诗词学堂小程序..."

# 颜色定义
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 检查是否为root用户
if [ "$EUID" -ne 0 ]; then
   echo -e "${RED}请使用root权限运行此脚本${NC}"
   echo "sudo ./deploy.sh"
   exit 1
fi

# 更新系统
echo -e "${YELLOW}📦 更新系统包...${NC}"
apt update && apt upgrade -y

# 安装必要的软件
echo -e "${YELLOW}🔧 安装Docker和Docker Compose...${NC}"
if ! command -v docker &> /dev/null; then
    # 安装Docker
    apt-get update
    apt-get install -y ca-certificates curl gnupg lsb-release

    # 添加Docker官方GPG密钥
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg

    # 添加Docker仓库
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null

    # 安装Docker
    apt-get update
    apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

    # 启动Docker服务
    systemctl start docker
    systemctl enable docker

    echo -e "${GREEN}✅ Docker安装完成${NC}"
else
    echo -e "${GREEN}✅ Docker已安装${NC}"
fi

# 安装Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo -e "${YELLOW}🔧 安装Docker Compose...${NC}"
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
    echo -e "${GREEN}✅ Docker Compose安装完成${NC}"
else
    echo -e "${GREEN}✅ Docker Compose已安装${NC}"
fi

# 安装Certbot（Let's Encrypt）
echo -e "${YELLOW}🔒 安装Certbot...${NC}"
apt-get install -y certbot python3-certbot-nginx

# 创建项目目录
PROJECT_DIR="/opt/shici-miniapp"
echo -e "${YELLOW}📁 创建项目目录: $PROJECT_DIR${NC}"
mkdir -p $PROJECT_DIR

# 复制项目文件（假设脚本在项目根目录下执行）
echo -e "${YELLOW}📋 复制项目文件...${NC}"
cp -r . $PROJECT_DIR/
cd $PROJECT_DIR

# 设置文件权限
echo -e "${YELLOW}🔐 设置文件权限...${NC}"
chmod 755 deploy.sh
chmod 644 .env.production
chmod -R 755 nginx/
chmod -R 755 backend/

# 创建必要的目录
echo -e "${YELLOW}📂 创建必要的目录...${NC}"
mkdir -p nginx/ssl
mkdir -p backend/logs
mkdir -p backend/uploads
mkdir -p mysql/conf.d

# 检查环境变量文件
if [ ! -f ".env.production" ]; then
    echo -e "${RED}❌ 未找到.env.production文件${NC}"
    echo "请复制.env.example并配置生产环境变量"
    exit 1
fi

# 提示用户配置环境变量
echo -e "${YELLOW}⚠️  请检查并配置以下环境变量：${NC}"
echo "1. 编辑 .env.production 文件"
echo "2. 设置安全的数据库密码"
echo "3. 配置微信小程序App ID和Secret"
echo "4. 配置AI服务API密钥"
echo ""
read -p "按Enter继续，或按Ctrl+C取消..."

# 获取SSL证书
echo -e "${YELLOW}🔒 获取SSL证书...${NC}"
echo "请确保域名shiyang.site已解析到此服务器"
read -p "按Enter继续获取SSL证书..."

# 获取SSL证书
certbot certonly --nginx -d shiyang.site -d www.shiyang.site --email your-email@example.com --agree-tos --no-eff-email

# 复制SSL证书到项目目录
cp /etc/letsencrypt/live/shiyang.site/fullchain.pem nginx/ssl/
cp /etc/letsencrypt/live/shiyang.site/privkey.pem nginx/ssl/
chmod 644 nginx/ssl/*.pem

# 设置自动续期
echo "0 12 * * * /usr/bin/certbot renew --quiet" | crontab -

# 停止可能运行的容器
echo -e "${YELLOW}🛑 停止现有容器...${NC}"
docker-compose down 2>/dev/null || true

# 构建并启动服务
echo -e "${YELLOW}🏗️  构建Docker镜像...${NC}"
docker-compose build

echo -e "${YELLOW}🚀 启动服务...${NC}"
docker-compose up -d

# 等待服务启动
echo -e "${YELLOW}⏳ 等待服务启动...${NC}"
sleep 30

# 检查服务状态
echo -e "${YELLOW}🔍 检查服务状态...${NC}"
docker-compose ps

# 初始化数据库
echo -e "${YELLOW}🗄️  初始化数据库...${NC}"
docker-compose exec api npm run init-db 2>/dev/null || echo "数据库初始化脚本未找到或已执行"

# 设置开机自启
echo -e "${YELLOW}🔧 设置开机自启...${NC}"
systemctl enable docker
echo "@reboot cd $PROJECT_DIR && docker-compose up -d" | crontab -

# 防火墙配置
echo -e "${YELLOW}🔥 配置防火墙...${NC}"
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

# 设置日志轮转
echo -e "${YELLOW}📋 设置日志轮转...${NC}"
cat > /etc/logrotate.d/shici-miniapp << EOF
$PROJECT_DIR/backend/logs/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 root root
    postrotate
        docker-compose restart api
    endscript
}
EOF

echo -e "${GREEN}🎉 部署完成！${NC}"
echo ""
echo "📝 部署信息："
echo "- 项目目录: $PROJECT_DIR"
echo "- 网站地址: https://shiyang.site"
echo "- API地址: https://shiyang.site/api/"
echo ""
echo "🔧 常用命令："
echo "- 查看服务状态: cd $PROJECT_DIR && docker-compose ps"
echo "- 查看日志: cd $PROJECT_DIR && docker-compose logs -f"
echo "- 重启服务: cd $PROJECT_DIR && docker-compose restart"
echo "- 停止服务: cd $PROJECT_DIR && docker-compose down"
echo ""
echo "📊 监控服务："
echo "- MySQL: localhost:3306"
echo "- Redis: localhost:6379"
echo "- Qdrant: localhost:6333"
echo "- 后端API: localhost:3000"
echo ""
echo "🔐 SSL证书自动续期已设置"
echo "🔄 开机自启已配置"
echo ""
echo -e "${GREEN}✅ 诗词学堂小程序部署成功！${NC}"