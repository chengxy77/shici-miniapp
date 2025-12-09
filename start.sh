#!/bin/bash

# 诗词学堂微信小程序启动脚本

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] ✓${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] ⚠${NC} $1"
}

log_error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ✗${NC} $1"
}

# 检查Docker是否安装
check_docker() {
    if ! command -v docker &> /dev/null; then
        log_error "Docker未安装，请先安装Docker"
        exit 1
    fi

    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose未安装，请先安装Docker Compose"
        exit 1
    fi

    log_success "Docker环境检查通过"
}

# 检查环境配置文件
check_env() {
    if [ ! -f .env ]; then
        log_warning ".env文件不存在，正在从.env.example创建..."
        cp .env.example .env
        log_warning "请编辑.env文件，填入正确的配置信息"
        read -p "按回车键继续..."
    fi

    log_success "环境配置文件检查通过"
}

# 检查数据库文件
check_database() {
    if [ ! -f ../chinese-poetry-data/poetry_db.sql ]; then
        log_error "数据库文件不存在: ../chinese-poetry-data/poetry_db.sql"
        exit 1
    fi

    log_success "数据库文件检查通过"
}

# 启动服务
start_services() {
    log "正在启动服务..."

    # 构建并启动服务
    docker-compose up -d --build

    # 等待服务启动
    log "等待服务启动完成..."
    sleep 30

    # 检查服务状态
    if docker-compose ps | grep -q "Up"; then
        log_success "服务启动成功"
        docker-compose ps
    else
        log_error "服务启动失败"
        docker-compose logs
        exit 1
    fi
}

# 检查服务健康状态
check_health() {
    log "检查服务健康状态..."

    # 检查API服务
    if curl -f http://localhost/health &> /dev/null; then
        log_success "API服务正常"
    else
        log_error "API服务异常"
    fi

    # 检查数据库连接
    if docker-compose exec -T mysql mysqladmin ping -h localhost &> /dev/null; then
        log_success "数据库连接正常"
    else
        log_error "数据库连接异常"
    fi

    # 检查Redis连接
    if docker-compose exec -T redis redis-cli ping | grep -q "PONG"; then
        log_success "Redis连接正常"
    else
        log_error "Redis连接异常"
    fi
}

# 显示访问信息
show_info() {
    echo ""
    echo "======================================"
    echo "🎉 诗词学堂微信小程序启动成功！"
    echo "======================================"
    echo ""
    echo "📡 API服务地址："
    echo "   本地访问: http://localhost/api"
    echo "   健康检查: http://localhost/health"
    echo ""
    echo "📊 管理命令："
    echo "   查看状态: docker-compose ps"
    echo "   查看日志: docker-compose logs -f"
    echo "   停止服务: docker-compose down"
    echo "   重启服务: docker-compose restart"
    echo ""
    echo "📱 小程序配置："
    echo "   1. 打开微信开发者工具"
    echo "   2. 导入项目: frontend 目录"
    echo "   3. 修改API地址为: http://localhost/api"
    echo ""
    echo "📚 更多信息请查看 README.md"
    echo "======================================"
}

# 主函数
main() {
    echo "🚀 启动诗词学堂微信小程序..."
    echo ""

    check_docker
    check_env
    check_database
    start_services
    check_health
    show_info
}

# 处理中断信号
trap 'log_warning "启动中断"; exit 1' INT TERM

# 执行主函数
main