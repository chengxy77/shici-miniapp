@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo ======================================
echo 🚀 启动诗词学堂微信小程序...
echo ======================================
echo.

REM 检查Docker是否安装
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker未安装，请先安装Docker Desktop
    pause
    exit /b 1
)

docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker Compose未安装，请先安装Docker Compose
    pause
    exit /b 1
)

echo ✓ Docker环境检查通过

REM 检查环境配置文件
if not exist .env (
    echo ⚠ .env文件不存在，正在从.env.example创建...
    copy .env.example .env >nul
    echo ⚠ 请编辑.env文件，填入正确的配置信息
    pause
)

echo ✓ 环境配置文件检查通过

REM 检查数据库文件
if not exist "..\chinese-poetry-data\poetry_db.sql" (
    echo ❌ 数据库文件不存在: ..\chinese-poetry-data\poetry_db.sql
    pause
    exit /b 1
)

echo ✓ 数据库文件检查通过

REM 启动服务
echo 正在启动服务...
docker-compose up -d --build

REM 等待服务启动
echo 等待服务启动完成...
timeout /t 30 /nobreak >nul

REM 检查服务状态
docker-compose ps | findstr "Up" >nul
if %errorlevel% equ 0 (
    echo ✓ 服务启动成功
    docker-compose ps
) else (
    echo ❌ 服务启动失败
    docker-compose logs
    pause
    exit /b 1
)

REM 检查服务健康状态
echo 正在检查服务健康状态...

REM 检查API服务
curl -f http://localhost/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✓ API服务正常
) else (
    echo ⚠ API服务可能需要更多时间启动
)

echo.
echo ======================================
echo 🎉 诗词学堂微信小程序启动成功！
echo ======================================
echo.
echo 📡 API服务地址：
echo    本地访问: http://localhost/api
echo    健康检查: http://localhost/health
echo.
echo 📊 管理命令：
echo    查看状态: docker-compose ps
echo    查看日志: docker-compose logs -f
echo    停止服务: docker-compose down
echo    重启服务: docker-compose restart
echo.
echo 📱 小程序配置：
echo    1. 打开微信开发者工具
echo    2. 导入项目: frontend 目录
echo    3. 修改API地址为: http://localhost/api
echo.
echo 📚 更多信息请查看 README.md
echo ======================================
echo.
pause