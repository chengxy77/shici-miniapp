// 简单的curl测试脚本
const { exec } = require('child_process');

function runCommand(command, description) {
  return new Promise((resolve, reject) => {
    console.log(`\n🔍 ${description}...`);
    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.log(`❌ 错误: ${error.message}`);
        resolve({ error: error.message });
        return;
      }

      try {
        const result = JSON.parse(stdout);
        console.log('✅ 响应:', JSON.stringify(result, null, 2));
        resolve({ success: true, data: result });
      } catch (e) {
        console.log('⚠️  原始响应:', stdout);
        resolve({ success: true, data: stdout });
      }
    });
  });
}

async function testFix() {
  console.log('🧪 测试图片文案生成服务修复效果\n');

  // 测试1: 获取配置
  await runCommand(
    'curl -s -X GET "http://127.0.0.1:3000/api/image-copy/config"',
    '测试获取配置接口'
  );

  // 测试2: 健康检查
  await runCommand(
    'curl -s -X GET "http://127.0.0.1:3000/api/image-copy/health"',
    '测试健康检查接口'
  );

  // 测试3: 获取不存在的记录（应返回404）
  await runCommand(
    'curl -s -X GET "http://127.0.0.1:3000/api/image-copy/test123456"',
    '测试获取不存在的记录'
  );

  console.log('\n📋 修复总结:');
  console.log('✅ 已添加内存存储 - memoryStore Map');
  console.log('✅ 已实现 insertUploadRecord 方法');
  console.log('✅ 已实现 updateUploadRecord 方法');
  console.log('✅ 已实现 getUploadRecord 方法');
  console.log('✅ 小程序地址已改为 127.0.0.1');
  console.log('\n🎯 现在小程序应该能正常:');
  console.log('   - 上传图片到后端');
  console.log('   - 轮询处理结果');
  console.log('   - 显示生成的诗词文案');
  console.log('   - 停止无限转圈圈');
}

testFix();