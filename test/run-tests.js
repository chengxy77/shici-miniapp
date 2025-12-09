#!/usr/bin/env node

/**
 * 诗词学堂小程序自动化测试运行脚本
 * 支持前端、后端、数据库等全套自动化测试
 */

const { exec, spawn } = require('child_process');
const { promisify } = require('util');
const fs = require('fs');
const path = require('path');

const execAsync = promisify(exec);

// 测试配置
const TEST_CONFIG = {
  backend: {
    path: './backend',
    commands: {
      install: 'npm install',
      test: 'npm test',
      testCoverage: 'npm run test:coverage',
      testApi: 'node tests/api.test.js',
      testDatabase: 'node tests/database.test.js'
    },
    requiredFiles: ['package.json', 'app.js', 'tests/'],
    requiredDeps: ['jest', 'supertest', 'mysql2', 'redis']
  },
  frontend: {
    path: './frontend',
    commands: {
      install: 'npm install',
      test: 'npm test',
      testCoverage: 'npm run test:coverage',
      testMiniprogram: 'node tests/miniprogram.test.js'
    },
    requiredFiles: ['package.json', 'app.js', 'tests/'],
    requiredDeps: ['jest']
  }
};

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// 检查文件是否存在
function checkFiles(dirPath, files) {
  log(`\n🔍 检查文件: ${dirPath}`, 'blue');
  const missingFiles = [];

  files.forEach(file => {
    const fullPath = path.join(dirPath, file);
    if (fs.existsSync(fullPath)) {
      log(`  ✅ ${file}`, 'green');
    } else {
      log(`  ❌ ${file}`, 'red');
      missingFiles.push(file);
    }
  });

  return missingFiles;
}

// 检查依赖
async function checkDependencies(dirPath, dependencies) {
  log(`\n📦 检查依赖: ${dirPath}`, 'blue');

  try {
    const packageJsonPath = path.join(dirPath, 'package.json');
    if (!fs.existsSync(packageJsonPath)) {
      log('  ❌ package.json 不存在', 'red');
      return false;
    }

    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    const installedDeps = {
      ...packageJson.dependencies,
      ...packageJson.devDependencies
    };

    let allInstalled = true;
    dependencies.forEach(dep => {
      if (installedDeps[dep]) {
        log(`  ✅ ${dep}`, 'green');
      } else {
        log(`  ❌ ${dep}`, 'red');
        allInstalled = false;
      }
    });

    return allInstalled;
  } catch (error) {
    log(`  ❌ 检查依赖失败: ${error.message}`, 'red');
    return false;
  }
}

// 安装依赖
async function installDependencies(dirPath, name) {
  log(`\n📥 安装 ${name} 依赖...`, 'yellow');

  try {
    process.chdir(dirPath);
    await execAsync('npm install', { timeout: 120000 });
    log(`✅ ${name} 依赖安装完成`, 'green');
    return true;
  } catch (error) {
    log(`❌ ${name} 依赖安装失败: ${error.message}`, 'red');
    return false;
  }
}

// 运行命令
async function runCommand(command, dirPath, name, timeout = 300000) {
  log(`\n🚀 运行 ${name}: ${command}`, 'cyan');

  try {
    process.chdir(dirPath);

    const { stdout, stderr } = await execAsync(command, {
      timeout,
      maxBuffer: 1024 * 1024 * 10 // 10MB buffer
    });

    if (stdout) {
      log(`📊 ${name} 输出:`, 'blue');
      console.log(stdout);
    }

    if (stderr) {
      log(`⚠️ ${name} 警告:`, 'yellow');
      console.log(stderr);
    }

    log(`✅ ${name} 执行成功`, 'green');
    return { success: true, stdout, stderr };
  } catch (error) {
    log(`❌ ${name} 执行失败: ${error.message}`, 'red');
    if (error.stdout) {
      console.log('错误输出:', error.stdout);
    }
    return { success: false, error: error.message, stdout: error.stdout, stderr: error.stderr };
  }
}

// 后端测试
async function runBackendTests() {
  log('\n🎯 开始后端测试', 'cyan');
  log('=' .repeat(50), 'cyan');

  const backend = TEST_CONFIG.backend;

  // 检查后端文件
  const missingFiles = checkFiles(backend.path, backend.requiredFiles);
  if (missingFiles.length > 0) {
    log(`❌ 后端缺少必要文件: ${missingFiles.join(', ')}`, 'red');
    return false;
  }

  // 检查后端依赖
  const depsOk = await checkDependencies(backend.path, backend.requiredDeps);
  if (!depsOk) {
    log('⚠️ 后端依赖不完整，尝试安装...', 'yellow');
    const installOk = await installDependencies(backend.path, '后端');
    if (!installOk) {
      return false;
    }
  }

  const results = {
    database: false,
    api: false,
    coverage: false
  };

  // 数据库测试
  log('\n📊 运行数据库测试...', 'yellow');
  const dbResult = await runCommand(backend.commands.testDatabase, backend.path, '数据库测试', 60000);
  results.database = dbResult.success;

  // API测试
  log('\n🔌 运行API测试...', 'yellow');
  const apiResult = await runCommand(backend.commands.testApi, backend.path, 'API测试', 120000);
  results.api = apiResult.success;

  // 覆盖率测试
  log('\n📈 运行覆盖率测试...', 'yellow');
  const coverageResult = await runCommand(backend.commands.testCoverage, backend.path, '覆盖率测试', 180000);
  results.coverage = coverageResult.success;

  // 输出测试结果
  log('\n📋 后端测试结果汇总:', 'cyan');
  log(`  📊 数据库测试: ${results.database ? '✅ 通过' : '❌ 失败'}`, results.database ? 'green' : 'red');
  log(`  🔌 API测试: ${results.api ? '✅ 通过' : '❌ 失败'}`, results.api ? 'green' : 'red');
  log(`  📈 覆盖率测试: ${results.coverage ? '✅ 通过' : '❌ 失败'}`, results.coverage ? 'green' : 'red');

  return Object.values(results).every(Boolean);
}

// 前端测试
async function runFrontendTests() {
  log('\n🎯 开始前端测试', 'cyan');
  log('=' .repeat(50), 'cyan');

  const frontend = TEST_CONFIG.frontend;

  // 检查前端文件
  const missingFiles = checkFiles(frontend.path, frontend.requiredFiles);
  if (missingFiles.length > 0) {
    log(`❌ 前端缺少必要文件: ${missingFiles.join(', ')}`, 'red');
    return false;
  }

  // 检查前端依赖
  const depsOk = await checkDependencies(frontend.path, frontend.requiredDeps);
  if (!depsOk) {
    log('⚠️ 前端依赖不完整，尝试安装...', 'yellow');
    const installOk = await installDependencies(frontend.path, '前端');
    if (!installOk) {
      return false;
    }
  }

  const results = {
    miniprogram: false,
    coverage: false
  };

  // 小程序测试
  log('\n📱 运行小程序测试...', 'yellow');
  const miniprogramResult = await runCommand(frontend.commands.testMiniprogram, frontend.path, '小程序测试', 90000);
  results.miniprogram = miniprogramResult.success;

  // 覆盖率测试
  log('\n📈 运行覆盖率测试...', 'yellow');
  const coverageResult = await runCommand(frontend.commands.testCoverage, frontend.path, '前端覆盖率测试', 120000);
  results.coverage = coverageResult.success;

  // 输出测试结果
  log('\n📋 前端测试结果汇总:', 'cyan');
  log(`  📱 小程序测试: ${results.miniprogram ? '✅ 通过' : '❌ 失败'}`, results.miniprogram ? 'green' : 'red');
  log(`  📈 覆盖率测试: ${results.coverage ? '✅ 通过' : '❌ 失败'}`, results.coverage ? 'green' : 'red');

  return Object.values(results).every(Boolean);
}

// 检查环境
async function checkEnvironment() {
  log('\n🔍 检查测试环境', 'blue');
  log('=' .repeat(50), 'blue');

  try {
    // 检查Node.js版本
    const nodeVersion = process.version;
    const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);

    if (majorVersion >= 16) {
      log(`✅ Node.js版本: ${nodeVersion}`, 'green');
    } else {
      log(`❌ Node.js版本过低: ${nodeVersion} (需要 >= 16.0.0)`, 'red');
      return false;
    }

    // 检查npm版本
    const npmVersion = await execAsync('npm --version');
    log(`✅ npm版本: ${npmVersion.stdout.trim()}`, 'green');

    // 检查项目目录
    if (!fs.existsSync('./backend')) {
      log('❌ 后端目录不存在', 'red');
      return false;
    }

    if (!fs.existsSync('./frontend')) {
      log('❌ 前端目录不存在', 'red');
      return false;
    }

    log('✅ 项目目录结构正常', 'green');
    return true;
  } catch (error) {
    log(`❌ 环境检查失败: ${error.message}`, 'red');
    return false;
  }
}

// 生成测试报告
function generateReport(backendResult, frontendResult, startTime) {
  const endTime = Date.now();
  const duration = Math.round((endTime - startTime) / 1000);

  log('\n' + '='.repeat(60), 'cyan');
  log('🎯 测试完成！', 'cyan');
  log('=' .repeat(60), 'cyan');

  log(`⏱️ 总耗时: ${duration} 秒`, 'blue');
  log(`📊 后端测试: ${backendResult ? '✅ 全部通过' : '❌ 部分失败'}`, backendResult ? 'green' : 'red');
  log(`📱 前端测试: ${frontendResult ? '✅ 全部通过' : '❌ 部分失败'}`, frontendResult ? 'green' : 'red');

  const allPassed = backendResult && frontendResult;
  log(`\n🏆 整体测试结果: ${allPassed ? '✅ 全部通过' : '❌ 存在失败'}`, allPassed ? 'green' : 'red');

  if (allPassed) {
    log('\n🎉 恭喜！所有测试均已通过，代码质量良好！', 'green');
  } else {
    log('\n⚠️ 部分测试未通过，请检查详细日志并修复问题。', 'yellow');
  }

  log('\n📊 测试报告位置:', 'blue');
  log('  📁 后端覆盖率报告: ./backend/coverage/html-report/index.html', 'blue');
  log('  📁 前端覆盖率报告: ./frontend/coverage/html-report/index.html', 'blue');
}

// 主函数
async function main() {
  const startTime = Date.now();

  log('🚀 诗词学堂小程序自动化测试', 'cyan');
  log('=' .repeat(60), 'cyan');

  // 检查命令行参数
  const args = process.argv.slice(2);
  const backendOnly = args.includes('--backend-only');
  const frontendOnly = args.includes('--frontend-only');
  const help = args.includes('--help') || args.includes('-h');

  if (help) {
    log('使用说明:', 'blue');
    log('  node run-tests.js              # 运行所有测试', 'white');
    log('  node run-tests.js --backend-only  # 仅运行后端测试', 'white');
    log('  node run-tests.js --frontend-only # 仅运行前端测试', 'white');
    log('  node run-tests.js --help         # 显示帮助', 'white');
    process.exit(0);
  }

  // 检查环境
  const envOk = await checkEnvironment();
  if (!envOk) {
    log('❌ 环境检查失败，终止测试', 'red');
    process.exit(1);
  }

  let backendResult = false;
  let frontendResult = false;

  try {
    if (frontendOnly) {
      frontendResult = await runFrontendTests();
    } else if (backendOnly) {
      backendResult = await runBackendTests();
    } else {
      backendResult = await runBackendTests();
      frontendResult = await runFrontendTests();
    }
  } catch (error) {
    log(`❌ 测试执行过程中发生错误: ${error.message}`, 'red');
  }

  // 生成测试报告
  generateReport(backendResult, frontendResult, startTime);

  // 设置退出码
  const exitCode = (backendResult && frontendResult) ? 0 : 1;
  process.exit(exitCode);
}

// 处理未捕获的异常
process.on('uncaughtException', (error) => {
  log(`❌ 未捕获的异常: ${error.message}`, 'red');
  console.error(error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  log(`❌ 未处理的Promise拒绝: ${reason}`, 'red');
  process.exit(1);
});

// 运行主函数
if (require.main === module) {
  main();
}

module.exports = {
  runBackendTests,
  runFrontendTests,
  checkEnvironment
};