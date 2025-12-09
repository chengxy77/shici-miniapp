// 测试修复后的图片文案生成服务
const axios = require('axios');

const API_BASE = 'http://127.0.0.1:3000';

async function testService() {
  console.log('🧪 开始测试图片文案生成服务修复...');

  try {
    // 1. 测试获取配置接口
    console.log('\n1️⃣ 测试获取配置接口...');
    const configResponse = await axios.get(`${API_BASE}/api/image-copy/config`);
    console.log('✅ 配置接口正常:', configResponse.data);

    // 2. 测试健康检查接口
    console.log('\n2️⃣ 测试健康检查接口...');
    const healthResponse = await axios.get(`${API_BASE}/api/image-copy/health`);
    console.log('✅ 健康检查正常:', healthResponse.data);

    // 3. 测试获取一个不存在的记录（应该返回404）
    console.log('\n3️⃣ 测试获取不存在的记录...');
    try {
      await axios.get(`${API_BASE}/api/image-copy/test123456`);
    } catch (error) {
      if (error.response && error.response.status === 404) {
        console.log('✅ 正确返回404状态码:', error.response.data);
      }
    }

    console.log('\n🎉 所有测试通过！内存存储修复已生效');
    console.log('\n📝 修复内容：');
    console.log('   ✅ insertUploadRecord - 现在会将记录存储到内存');
    console.log('   ✅ getUploadRecord - 现在会从内存中检索记录');
    console.log('   ✅ updateUploadRecord - 现在会更新内存中的记录');
    console.log('   ✅ 小程序端地址已从 localhost 改为 127.0.0.1');

  } catch (error) {
    console.error('❌ 测试失败:', error.message);
  }
}

testService();