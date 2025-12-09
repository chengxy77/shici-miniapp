#!/usr/bin/env node

const { initializePoemVectors } = require('./scripts/init-poem-vectors');
const { testQdrantSimple } = require('./test-qdrant-simple');
const logger = require('./utils/logger');

async function startWithVectorInit() {
  console.log('🚀 启动诗词小程序服务（包含向量数据初始化）...\n');

  try {
    // 1. 测试Qdrant连接
    console.log('📡 测试Qdrant连接...');
    await testQdrantSimple();

    // 2. 初始化诗词向量数据
    console.log('\n📚 初始化诗词向量数据...');
    await initializePoemVectors();

    console.log('\n✅ 所有初始化完成！');

    // 3. 启动API服务器
    console.log('\n🌟 启动API服务器...');
    require('./app');

  } catch (error) {
    console.error('\n❌ 启动过程中发生错误:', error);
    logger.error('启动失败:', error);
    process.exit(1);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  startWithVectorInit().catch(console.error);
}

module.exports = { startWithVectorInit };