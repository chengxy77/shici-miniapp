#!/bin/bash

# 快速部署脚本 - 诗词学堂小程序
# 适用于已配置好的Ubuntu 24.04服务器

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}🚀 诗词学堂小程序快速部署${NC}"

# 检查当前目录
if [ ! -f "docker-compose.yml" ]; then
    echo -e "${RED}❌ 请在项目根目录执行此脚本${NC}"
    exit 1
fi

# 检查环境变量文件
if [ ! -f ".env.production" ]; then
    echo -e "${RED}❌ 未找到.env.production文件${NC}"
    echo "请复制.env.example并配置生产环境变量"
    exit 1
fi

# 创建必要目录
echo -e "${YELLOW}📂 创建目录...${NC}"
mkdir -p nginx/ssl backend/logs backend/uploads

# 检查Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker未安装，请先运行完整部署脚本${NC}"
    exit 1
fi

# 检查SSL证书
if [ ! -f "nginx/ssl/fullchain.pem" ]; then
    echo -e "${YELLOW}🔒 获取SSL证书...${NC}"
    certbot certonly --nginx -d shiyang.site -d www.shiyang.site --non-interactive --agree-tos --email admin@shiyang.site || {
        echo -e "${YELLOW}⚠️ 自动获取SSL证书失败，请手动获取证书后重试${NC}"
        echo "证书路径: nginx/ssl/fullchain.pem, nginx/ssl/privkey.pem"
        exit 1
    }

    # 复制证书
    cp /etc/letsencrypt/live/shiyang.site/fullchain.pem nginx/ssl/
    cp /etc/letsencrypt/live/shiyang.site/privkey.pem nginx/ssl/
    chmod 644 nginx/ssl/*.pem
fi

# 停止现有服务
echo -e "${YELLOW}🛑 停止现有服务...${NC}"
docker-compose down 2>/dev/null || true

# 启动服务
echo -e "${YELLOW}🚀 启动服务...${NC}"
docker-compose up -d --build

# 等待服务启动
echo -e "${YELLOW}⏳ 等待服务启动...${NC}"
sleep 30

# 检查服务状态
echo -e "${YELLOW}🔍 检查服务状态...${NC}"
docker-compose ps

# 健康检查
echo -e "${YELLOW}🏥 执行健康检查...${NC}"
if curl -f https://shiyang.site/health &>/dev/null; then
    echo -e "${GREEN}✅ 服务运行正常${NC}"
else
    echo -e "${RED}❌ 健康检查失败，请查看日志${NC}"
    docker-compose logs
fi

echo -e "${GREEN}🎉 快速部署完成！${NC}"
echo "网站地址: https://shiyang.site"
echo "API地址: https://shiyang.site/api/"