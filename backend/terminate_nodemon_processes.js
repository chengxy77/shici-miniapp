// 使用Node.js内置功能终止所有nodemon进程的脚本
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// 配置日志文件
const logFile = path.join(__dirname, 'logs', 'terminations.log');

// 读取现有日志内容
let existingLogs = '';
if (fs.existsSync(logFile)) {
  existingLogs = fs.readFileSync(logFile, 'utf8');
}

console.log('🔍 读取现有日志内容...');
console.log('📄 日志文件大小:', existingLogs.length, 'characters');

// 递归所有nodemon进程
function getAllNodemonProcesses() {
  return new Promise((resolve, reject) => {
    const processes = [];

    exec('tasklist', { shell: true }, (error, stdout, stderr) => {
      if (error) {
        console.error('❌ 获取进程列表失败:', error);
        return reject(error);
      }

      const output = stdout.toString();
      const lines = output.split('\n');

      lines.forEach(line => {
        // 查找nodemon.exe进程
        const nodemonMatch = line.match(/.*nodemon\.exe\s+(\d+).*\s+(\d+)/);
        if (nodemonMatch) {
          const pid = parseInt(nodemonMatch[1]);
          processes.push({ name: 'nodemon', pid: pid, status: 'running' });
          console.log(`🔍 找到nodemon进程，PID: ${pid}`);
        }
      });

      return Promise.resolve(processes);
    });
  });
}

// 终止所有nodemon进程
function terminateNodemonProcesses() {
  console.log('🔍 开始终止所有nodemon进程...');

  if (processes.length === 0) {
    console.log('❌ 没有找到nodemon进程');
    return;
  }

  console.log(`🔍 找到 ${processes.length} 个nodemon进程`);

  const terminationPromises = processes.map(proc => {
    return new Promise((resolve, reject) => {
      if (proc.status === 'running') {
        const pid = proc.pid;
        console.log(`🔍 正在终止进程: ${pid} (状态: ${proc.status})`);

        try {
          // 发送SIGTERM信号
          process.kill(pid, 'SIGTERM');
          console.log(`✅ 成功向进程 ${pid} 发送SIGTERM信号`);
          return { success: true };
        } catch (error) {
          console.error(`❌ 终止进程 ${pid} 失败: ${error.message}`);
          return { success: false, error: error.message };
        }
      });
    });

    return Promise.all(terminationPromises);
  });
}

// 写入终止日志
function logTermination(pid, success, error = null) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] 终止进程 PID: ${pid}, 成功: ${success}, 失败: ${error}`;

  if (fs.existsSync(logFile)) {
    fs.appendFileSync(logFile, `${logEntry}\n`);
  }
}

// 逐个终止
processes.forEach(proc => {
  terminateNodemonProcesses(proc.pid, proc.status)
    .then(result => {
    if (result.success) {
      logTermination(proc.pid, result.success, null);
    }
    })
    .catch(error => {
      logTermination(proc.pid, false, error.message);
    }
  });
  });
}

// 主函数
async function main() {
  try {
    console.log('🔍 开始执行进程终止...');

    const processes = await getAllNodemonProcesses();

    if (processes.length > 0) {
      console.log(`🔍 找到 ${processes.length} 个nodemon进程`);

      // 逐个终止
      const terminationPromises = processes.map(proc => {
        return terminateNodemonProcesses(proc.pid, proc.status);
      });

      const results = await Promise.all(terminationPromises);

      const successCount = results.filter(r => r.success).length;
      const failureCount = results.length - successCount;

      console.log(`\n🎉 终止结果: 成功 ${successCount}/${results.length}, 失败: ${failureCount}`);

      if (failureCount === 0) {
        console.log('\n✅ 所有nodemon进程已成功终止，端口3000已释放');
      }

      // 强制退出npm run
      console.log('\n🔍 强制退出npm run，确保端口释放...');
      const npmRun = spawn('npm', ['run', 'dev'], { shell: true, detached: true });

      npmRun.stdout.on('close', (code) => {
        if (code === 0) {
          console.log('\n✅ npm run进程已退出，端口3000应该已经释放');
        }
      });

      setTimeout(() => {
        process.exit(0);
      }, 2000);
    } catch (error) {
        console.error(`\n❌ 强制退出npm run失败: ${error.message}`);
      }
    });

    } catch (error) {
      console.error(`\n❌ 终止进程时出错: ${error.message}`);
      }
    }

  } catch (error) {
    console.error(`\n❌ 脚本执行出错: ${error.message}`);
    }
  }
}

// 启动时打印开始信息
console.log('\n🔍 进程终止脚本已准备就绪...');
console.log('\n📝 配置信息:');
console.log('- DOUBAO_BASE_URL:', process.env.DOUBAO_BASE_URL);
console.log('- DOUBAO_MODEL:', process.env.DOUBAO_MODEL);
console.log('- DOUBAO_EMBEDDING_MODEL:', process.env.DOUBAO_EMBEDDING_MODEL);
console.log('- DOUBAO_API_KEY exists:', !!process.env.DOUBAO_API_KEY ? '存在' : '未设置');
console.log('- DOUBAO_API_KEY (前10位):', process.env.DOUBAO_API_KEY ? process.env.DOUBAO_API_KEY.substring(0, 10) + '...' : '未设置');

main();
    } catch (error) {
    console.error('\n❌ 启动脚本执行出错:', error.message);
    }
}

main();
"