// 终止所有Node.js进程的脚本
const { exec } = require('child_process');

console.log('🔍 开始终止所有Node.js进程...');

// 使用tasklist命令查找所有进程
exec('tasklist', { shell: true }, (error, stdout, stderr) => {
  if (error) {
    console.error('❌ 获取进程列表失败:', error);
    return;
  }

  const processLines = stdout.split('\n').filter(line => line.includes('node') || line.includes('npm run'));

  processLines.forEach(line => {
    const match = line.match(/.*pid:\s*(\d+)/);
    if (match) {
      const pid = match[1];
      console.log(`🔍 找到Node.js进程，PID: ${pid}`);

      // 尝试温和终止进程
      try {
        exec(`taskkill /F /PID ${pid}`, (error, stdout, stderr) => {
          if (!error) {
            console.log(`✅ 成功终止进程 PID: ${pid}`);
          } else {
            console.error(`❌ 终止进程 PID: ${pid} 失败: ${error.message}`);
          }
        });
      } catch (killError) {
        console.error(`❌ 终止进程时出错: ${killError.message}`);
      }
    }
    });
  });

console.log('🎉 进程终止完成，端口3000应该已经释放');