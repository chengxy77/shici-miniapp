# 诗词学堂小程序部署脚本 (PowerShell版本)
# 适用于从Windows 11本地部署到Ubuntu 24.04云服务器

param(
    [Parameter(Mandatory=$true)]
    [string]$ServerIP,

    [Parameter(Mandatory=$true)]
    [string]$SSHUser = "root",

    [Parameter(Mandatory=$false)]
    [string]$SSHPort = "22",

    [Parameter(Mandatory=$false)]
    [string]$ProjectPath = "."
)

# 颜色输出
function Write-ColorOutput {
    param([string]$Message, [string]$Color = "White")
    Write-Host $Message -ForegroundColor $Color
}

# 检查SSH连接
function Test-SSHConnection {
    try {
        $result = ssh -o BatchMode=yes -o ConnectTimeout=5 $SSHUser@$ServerIP "echo 'SSH连接成功'" 2>&1
        if ($LASTEXITCODE -eq 0) {
            return $true
        } else {
            Write-ColorOutput "❌ SSH连接失败: $result" "Red"
            return $false
        }
    } catch {
        Write-ColorOutput "❌ SSH连接失败: $($_.Exception.Message)" "Red"
        return $false
    }
}

# 主部署函数
function Start-Deployment {
    Write-ColorOutput "🚀 开始部署诗词学堂小程序到服务器 $ServerIP..." "Green"

    # 检查SSH连接
    Write-ColorOutput "🔍 检查SSH连接..." "Yellow"
    if (-not (Test-SSHConnection)) {
        Write-ColorOutput "❌ 无法连接到服务器，请检查SSH配置" "Red"
        Write-ColorOutput "提示: 可能需要配置SSH密钥或密码认证" "Yellow"
        exit 1
    }

    # 压缩项目文件
    Write-ColorOutput "📦 压缩项目文件..." "Yellow"
    $timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $zipFile = "shici-miniapp-$timestamp.zip"

    # 创建临时目录
    $tempDir = "temp-deploy"
    if (Test-Path $tempDir) {
        Remove-Item -Recurse -Force $tempDir
    }
    New-Item -ItemType Directory -Path $tempDir | Out-Null

    # 复制项目文件（排除不必要的文件）
    $excludeFiles = @(
        "node_modules", ".git", "logs", "uploads", "*.log",
        ".DS_Store", "Thumbs.db", "*.tmp", "temp-deploy"
    )

    Copy-Item -Path $ProjectPath\* -Destination $tempDir -Recurse -Force
    foreach ($exclude in $excludeFiles) {
        if (Test-Path "$tempDir\$exclude") {
            Remove-Item -Recurse -Force "$tempDir\$exclude" -ErrorAction SilentlyContinue
        }
    }

    # 压缩文件
    Compress-Archive -Path "$tempDir\*" -DestinationPath $zipFile -Force
    Remove-Item -Recurse -Force $tempDir

    Write-ColorOutput "✅ 项目文件已压缩: $zipFile" "Green"

    # 上传文件到服务器
    Write-ColorOutput "📤 上传项目文件到服务器..." "Yellow"
    $uploadResult = scp -P $SSHPort $zipFile "$SSHUser@$ServerIP:/tmp/"
    if ($LASTEXITCODE -ne 0) {
        Write-ColorOutput "❌ 文件上传失败" "Red"
        exit 1
    }

    # 在服务器上执行部署
    Write-ColorOutput "🔧 在服务器上执行部署..." "Yellow"

    $remoteCommands = @"
# 创建项目目录
mkdir -p /opt/shici-miniapp
cd /opt/shici-miniapp

# 解压项目文件
unzip -o /tmp/$zipFile
rm /tmp/$zipFile

# 赋予执行权限
chmod +x deploy.sh

# 执行部署脚本
echo "开始执行服务器端部署脚本..."
./deploy.sh
"@

    $remoteCommand = $remoteCommands -replace "`r`n", "`n"
    ssh -p $SSHPort "$SSHUser@$ServerIP" "$remoteCommand"

    if ($LASTEXITCODE -eq 0) {
        Write-ColorOutput "🎉 部署成功！" "Green"
    } else {
        Write-ColorOutput "❌ 部署失败，请检查服务器日志" "Red"
        exit 1
    }

    # 清理本地临时文件
    Remove-Item -Force $zipFile -ErrorAction SilentlyContinue

    Write-ColorOutput ""
    Write-ColorOutput "📝 部署信息：" "Cyan"
    Write-ColorOutput "- 服务器地址: $ServerIP" "White"
    Write-ColorOutput "- 网站地址: https://shiyang.site" "White"
    Write-ColorOutput "- API地址: https://shiyang.site/api/" "White"
    Write-ColorOutput ""
    Write-ColorOutput "🔧 后续管理命令：" "Cyan"
    Write-ColorOutput "ssh $SSHUser@$ServerIP 'cd /opt/shici-miniapp && docker-compose ps'" "White"
    Write-ColorOutput "ssh $SSHUser@$ServerIP 'cd /opt/shici-miniapp && docker-compose logs -f'" "White"
}

# 预检查
function Pre-Deployment-Check {
    Write-ColorOutput "🔍 部署前检查..." "Yellow"

    # 检查当前目录
    if (-not (Test-Path "$ProjectPath\docker-compose.yml")) {
        Write-ColorOutput "❌ 未找到docker-compose.yml文件，请确认项目路径" "Red"
        exit 1
    }

    # 检查环境变量文件
    if (-not (Test-Path "$ProjectPath\.env.production")) {
        Write-ColorOutput "❌ 未找到.env.production文件" "Red"
        Write-ColorOutput "请复制.env.example并配置生产环境变量" "Yellow"
        exit 1
    }

    # 提示用户检查配置
    Write-ColorOutput ""
    Write-ColorOutput "⚠️  请确认以下配置已正确设置：" "Yellow"
    Write-ColorOutput "1. .env.production中的数据库密码" "White"
    Write-ColorOutput "2. 微信小程序App ID和Secret" "White"
    Write-ColorOutput "3. AI服务API密钥" "White"
    Write-ColorOutput "4. 域名shiyang.site已解析到服务器 $ServerIP" "White"
    Write-ColorOutput ""

    $confirm = Read-Host "确认配置正确？(y/N)"
    if ($confirm -ne "y" -and $confirm -ne "Y") {
        Write-ColorOutput "部署已取消" "Yellow"
        exit 0
    }
}

# 主程序
try {
    Pre-Deployment-Check
    Start-Deployment
} catch {
    Write-ColorOutput "❌ 部署过程中发生错误: $($_.Exception.Message)" "Red"
    exit 1
}