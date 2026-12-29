@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo   东软云医院 HIS - 前端启动
echo ============================================

where node >nul 2>nul
if errorlevel 1 (
    echo [错误] 未找到 Node.js，请先安装 Node.js 14 或更高版本并重新打开终端。
    pause
    exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
    echo [错误] 未找到 npm，请检查 Node.js 安装是否完整。
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [1/2] 首次运行，正在安装前端依赖，请稍候...
    call npm install
    if errorlevel 1 (
        echo [错误] npm install 失败，请检查网络后重试。
        pause
        exit /b 1
    )
)

echo [2/2] 正在启动前端开发服务器，启动后浏览器会自动打开 http://localhost:8080
echo 提示：请确保后端 8091 和 8092 服务已启动。
call npm run serve
pause
