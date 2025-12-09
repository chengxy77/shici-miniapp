@echo off
:: 诗词学堂小程序自动化测试脚本 (Windows批处理版本)
:: 便于在Windows环境下快速运行测试

title 诗词学堂小程序自动化测试

:: 设置颜色代码
set "GREEN=[32m"
set "RED=[31m"
set "YELLOW=[33m"
set "BLUE=[34m"
set "CYAN=[36m"
set "WHITE=[37m"
set "RESET=[0m"

echo %CYAN%=============================================%RESET%
echo %CYAN%     诗词学堂小程序自动化测试启动器       %RESET%
echo %CYAN%=============================================%RESET%
echo.

:: 检查Node.js是否安装
echo %BLUE%检查Node.js环境...%RESET%
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo %RED%❌ Node.js未安装或未添加到PATH环境变量%RESET%
    echo %YELLOW%请访问 https://nodejs.org 下载并安装Node.js%RESET%
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo %GREEN%✅ Node.js版本: %NODE_VERSION%%RESET%
)

:: 检查npm是否可用
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo %RED%❌ npm不可用%RESET%
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
    echo %GREEN%✅ npm版本: %NPM_VERSION%%RESET%
)

:: 检查项目目录结构
echo.
echo %BLUE%检查项目目录结构...%RESET%

if not exist "backend" (
    echo %RED%❌ backend目录不存在%RESET%
    pause
    exit /b 1
) else (
    echo %GREEN%✅ backend目录存在%RESET%
)

if not exist "frontend" (
    echo %RED%❌ frontend目录不存在%RESET%
    pause
    exit /b 1
) else (
    echo %GREEN%✅ frontend目录存在%RESET%
)

if not exist "run-tests.js" (
    echo %RED%❌ run-tests.js测试脚本不存在%RESET%
    pause
    exit /b 1
) else (
    echo %GREEN%✅ 测试脚本存在%RESET%
)

:: 显示菜单
echo.
echo %CYAN%请选择测试类型:%RESET%
echo %YELLOW%1.%RESET% 运行所有测试
echo %YELLOW%2.%RESET% 仅运行后端测试
echo %YELLOW%3.%RESET% 仅运行前端测试
echo %YELLOW%4.%RESET% 检查环境和依赖
echo %YELLOW%5.%RESET% 退出
echo.

set /p choice="请输入选择 (1-5): "

if "%choice%"=="1" (
    echo %CYAN%🚀 开始运行所有测试...%RESET%
    node run-tests.js
    goto :end
)

if "%choice%"=="2" (
    echo %CYAN%🚀 开始运行后端测试...%RESET%
    node run-tests.js --backend-only
    goto :end
)

if "%choice%"=="3" (
    echo %CYAN%🚀 开始运行前端测试...%RESET%
    node run-tests.js --frontend-only
    goto :end
)

if "%choice%"=="4" (
    goto :check_env
)

if "%choice%"=="5" (
    echo %YELLOW%退出测试程序%RESET%
    goto :exit
)

echo %RED%无效的选择，请重新运行脚本%RESET%
pause
exit /b 1

:check_env
echo.
echo %CYAN%=============================================%RESET%
echo %CYAN%           环境和依赖检查详情             %RESET%
echo %CYAN%=============================================%RESET%

echo.
echo %BLUE%📊 检查后端依赖...%RESET%
cd backend

if not exist "package.json" (
    echo %RED%❌ backend/package.json不存在%RESET%
    cd ..
    goto :backend_deps_fail
)

echo %GREEN%✅ backend/package.json存在%RESET%

:: 检查后端依赖是否完整
echo %BLUE%检查关键依赖...%RESET%
findstr /C:"jest" package.json >nul 2>&1
if %errorlevel% equ 0 (
    echo %GREEN%✅ jest (测试框架)%RESET%
) else (
    echo %RED%❌ jest (测试框架)%RESET%
)

findstr /C:"supertest" package.json >nul 2>&1
if %errorlevel% equ 0 (
    echo %GREEN%✅ supertest (HTTP测试)%RESET%
) else (
    echo %RED%❌ supertest (HTTP测试)%RESET%
)

findstr /C:"mysql2" package.json >nul 2>&1
if %errorlevel% equ 0 (
    echo %GREEN%✅ mysql2 (MySQL驱动)%RESET%
) else (
    echo %RED%❌ mysql2 (MySQL驱动)%RESET%
)

findstr /C:"redis" package.json >nul 2>&1
if %errorlevel% equ 0 (
    echo %GREEN%✅ redis (Redis客户端)%RESET%
) else (
    echo %RED%❌ redis (Redis客户端)%RESET%
)

cd ..

echo.
echo %BLUE%📱 检查前端依赖...%RESET%
cd frontend

if not exist "package.json" (
    echo %RED%❌ frontend/package.json不存在%RESET%
    cd ..
    goto :frontend_deps_fail
)

echo %GREEN%✅ frontend/package.json存在%RESET%

:: 检查前端依赖
findstr /C:"jest" package.json >nul 2>&1
if %errorlevel% equ 0 (
    echo %GREEN%✅ jest (测试框架)%RESET%
) else (
    echo %RED%❌ jest (测试框架)%RESET%
)

cd ..

echo.
echo %BLUE%🔍 检查测试文件...%RESET%

if exist "backend\tests\api.test.js" (
    echo %GREEN%✅ backend/tests/api.test.js%RESET%
) else (
    echo %RED%❌ backend/tests/api.test.js%RESET%
)

if exist "backend\tests\database.test.js" (
    echo %GREEN%✅ backend/tests/database.test.js%RESET%
) else (
    echo %RED%❌ backend/tests/database.test.js%RESET%
)

if exist "frontend\tests\miniprogram.test.js" (
    echo %GREEN%✅ frontend/tests/miniprogram.test.js%RESET%
) else (
    echo %RED%❌ frontend/tests/miniprogram.test.js%RESET%
)

echo.
echo %CYAN%=============================================%RESET%
echo %GREEN%环境检查完成！%RESET%
echo %YELLOW%如果所有项目都显示 ✅，说明测试环境已准备就绪。%RESET%
echo.
echo %YELLOW%提示:%RESET%
echo %WHITE%- 如果某些依赖缺失，请运行 npm install 安装%RESET%
echo %WHITE%- 如果缺少测试文件，请确保已正确下载完整的项目%RESET%
echo %WHITE%- 运行测试前，请确保后端服务和数据库正在运行%RESET%

goto :end

:backend_deps_fail
echo %RED%后端依赖检查失败%RESET%
goto :end

:frontend_deps_fail
echo %RED%前端依赖检查失败%RESET%
goto :end

:end
echo.
echo %CYAN%测试完成！%RESET%
echo %YELLOW%查看测试报告:%RESET%
echo %WHITE%- 后端覆盖率报告: backend\coverage\html-report\index.html%RESET%
echo %WHITE%- 前端覆盖率报告: frontend\coverage\html-report\index.html%RESET%
echo.

:exit
echo %YELLOW%按任意键退出...%RESET%
pause >nul
exit /b 0