#!/usr/bin/env node

const axios = require('axios');

// 测试API连接
async function testAPI() {
  console.log('=== 前端功能测试 ===');

  // 1. 测试获取配置
  try {
    console.log('\n1. 测试获取配置API...');
    const configResponse = await axios.get('http://127.0.0.1:3000/api/image-copy/config');
    console.log('配置API响应:', configResponse.data);
  } catch (error) {
    console.error('配置API测试失败:', error.message);
  }

  // 2. 测试获取已存在的处理结果
  try {
    console.log('\n2. 测试获取处理结果API...');
    const resultResponse = await axios.get('http://127.0.0.1:3000/api/image-copy/2251');
    console.log('结果API响应状态:', resultResponse.data.code);

    if (resultResponse.data.code === 200) {
      const result = resultResponse.data.data;
      console.log('\n✅ API响应正常:');
      console.log('- 上传ID:', result.upload_id);
      console.log('- 处理状态:', result.status === 2 ? '成功' : '其他');
      console.log('- 图片URL:', result.image_url);
      console.log('- AI描述长度:', result.ai_description ? result.ai_description.content.length : 0);
      console.log('- 匹配诗词数量:', result.match_result ? result.match_result.length : 0);
      console.log('- 生成文案长度:', result.generated_copy ? result.generated_copy.length : 0);

      if (result.match_result && result.match_result.length > 0) {
        console.log('\n✅ 匹配的诗词:');
        result.match_result.forEach((poem, index) => {
          console.log(`${index + 1}. ${poem.title} - ${poem.author_name || '未知作者'} (相似度: ${poem.similarity?.toFixed(3)})`);
        });
      }

      if (result.generated_copy) {
        console.log('\n✅ 生成的文案:');
        console.log(result.generated_copy);
      }
    }
  } catch (error) {
    console.error('结果API测试失败:', error.message);
    if (error.response) {
      console.error('错误详情:', error.response.data);
    }
  }

  // 3. 测试健康检查
  try {
    console.log('\n3. 测试健康检查API...');
    const healthResponse = await axios.get('http://127.0.0.1:3000/api/image-copy/health');
    console.log('健康检查响应:', healthResponse.data);
  } catch (error) {
    console.error('健康检查失败:', error.message);
  }

  console.log('\n=== 测试完成 ===');
  console.log('\n📱 前端应该能够:');
  console.log('1. 正确获取处理结果');
  console.log('2. 显示AI识别的图片内容');
  console.log('3. 展示匹配的诗词列表');
  console.log('4. 显示生成的文案');
  console.log('5. 支持复制文案功能');
}

// 执行测试
testAPI().catch(console.error);