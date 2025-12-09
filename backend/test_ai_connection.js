// 测试AI服务连接的脚本
const AIService = require('./services/aiService');
const logger = require('./utils/logger');

async function testAIConnection() {
  console.log('\n🧪 开始测试AI服务连接...\n');

  try {
    // 1. 测试基础连接
    console.log('1️⃣ 测试AI服务基础连接...');
    const connectionResult = await AIService.testConnection();
    console.log('连接结果:', connectionResult);

    // 2. 测试图片分析（使用简单文本模拟）
    console.log('\n2️⃣ 测试图片分析功能...');
    try {
      // 使用一个简单的base64图片数据（1x1像素的透明图片）
      const simpleImageData = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHhgAADzLbM/wAA';

      const analysisResult = await AIService.analyzeImage(simpleImageData);
      console.log('✅ 图片分析成功');
      console.log('分析结果预览:', JSON.stringify(analysisResult, null, 2));
    } catch (error) {
      console.error('❌ 图片分析失败:', error.message);
    }

    // 3. 测试文本向量化
    console.log('\n3️⃣ 测试文本向量化功能...');
    try {
      const testText = '测试文本向量生成';
      const vector = await AIService.generateTextVector(testText);
      console.log('✅ 文本向量化成功');
      console.log('向量维度:', vector ? vector.length : 'null');
    } catch (error) {
      console.error('❌ 文本向量化失败:', error.message);
    }

  } catch (error) {
    console.error('\n💥 连接测试完全失败:', error.message);
    console.error('详细错误:', error);
  }
}

// 显示配置信息
console.log('📋 配置信息:');
console.log('- DOUBAO_BASE_URL:', process.env.DOUBAO_BASE_URL);
console.log('- DOUBAO_MODEL:', process.env.DOUBAO_MODEL);
console.log('- DOUBAO_EMBEDDING_MODEL:', process.env.DOUBAO_EMBEDDING_MODEL);
console.log('- API Key (前10位):', process.env.DOUBAO_API_KEY ? process.env.DOUBAO_API_KEY.substring(0, 10) + '...' : '未设置');

testAIConnection().then(() => {
  console.log('\n🎯 测试完成');
  process.exit(0);
}).catch((error) => {
  console.error('\n💥 测试脚本执行失败:', error);
  process.exit(1);
});