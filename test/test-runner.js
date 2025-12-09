#!/usr/bin/env node

/**
 * 简化的测试运行器
 * 快速运行后端和前端测试
 */

const { exec, spawn } = require('child_process');
const path = require('path');

function log(message, type = 'info') {
  const colors = {
    info: '\x1b[36m',
    success: '\x1b[32m',
    error: '\x1b[31m',
    warning: '\x1b[33m',
    reset: '\x1b[0m'
  };
  console.log(`${colors[type]}${message}${colors.reset}`);
}

async function runCommand(command, cwd, name, timeout = 60000) {
  return new Promise((resolve, reject) => {
    log(`🚀 运行 ${name}: ${command}`, 'info');

    const child = spawn(command, { shell: true, cwd, stdio: 'pipe' });
    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    child.on('close', (code) => {
      if (code === 0) {
        log(`✅ ${name} 执行成功`, 'success');
        resolve({ success: true, stdout, stderr });
      } else {
        log(`❌ ${name} 执行失败 (退出码: ${code})`, 'error');
        log(`错误输出: ${stderr}`, 'error');
        resolve({ success: false, stdout, stderr, code });
      }
    });

    child.on('error', (error) => {
      log(`❌ ${name} 执行异常: ${error.message}`, 'error');
      reject(error);
    });

    // 超时处理
    setTimeout(() => {
      child.kill();
      reject(new Error(`${name} 执行超时`));
    }, timeout);
  });
}

async function main() {
  const args = process.argv.slice(2);
  const backendOnly = args.includes('--backend');
  const frontendOnly = args.includes('--frontend');

  log('🎯 诗词学堂小程序自动化测试', 'info');
  log('='.repeat(50), 'info');

  try {
    if (!frontendOnly) {
      log('\n📊 开始后端测试', 'info');
      log('-'.repeat(30), 'info');

      // 检查后端服务是否运行
      try {
        await runCommand('curl -s http://localhost:3000/health', '.', '后端健康检查', 5000);
        log('✅ 后端服务运行正常', 'success');
      } catch (error) {
        log('⚠️ 后端服务未运行，请先启动后端服务', 'warning');
        log('  命令: cd backend && npm run dev', 'info');
      }

      // 运行后端数据库测试
      const dbResult = await runCommand('node tests/database.test.js', './backend', '数据库测试');

      // 运行后端API测试
      const apiResult = await runCommand('node tests/api.test.js', './backend', 'API测试');

      if (dbResult.success && apiResult.success) {
        log('🎉 后端测试全部通过！', 'success');
      } else {
        log('❌ 后端测试存在问题', 'error');
      }
    }

    if (!backendOnly) {
      log('\n📱 开始前端测试', 'info');
      log('-'.repeat(30), 'info');

      // 运行前端测试
      const frontendResult = await runCommand('node tests/miniprogram.test.js', './frontend', '前端测试');

      if (frontendResult.success) {
        log('🎉 前端测试全部通过！', 'success');
      } else {
        log('❌ 前端测试存在问题', 'error');
      }
    }

    log('\n🏆 测试完成！', 'success');
    log('查看详细测试报告:', 'info');
    log('  后端: backend/coverage/html-report/index.html', 'info');
    log('  前端: frontend/coverage/html-report/index.html', 'info');

  } catch (error) {
    log(`❌ 测试执行失败: ${error.message}`, 'error');
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { runCommand };