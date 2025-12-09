/**
 * 后端API自动化测试脚本
 * 诗词学堂微信小程序后端接口测试
 *
 * 测试覆盖：
 * - 健康检查
 * - 用户认证
 * - 诗词管理
 * - 学习记录
 * - 用户管理
 * - 错误处理
 */

const request = require('supertest');
const app = require('../app');
const mysql = require('mysql2/promise');
const redis = require('redis');

// 测试配置
const TEST_CONFIG = {
  API_BASE: 'http://localhost:3000',
  TEST_DB_NAME: 'poetry_test',
  TEST_REDIS_DB: 1,
  TIMEOUT: 30000
};

// 测试数据
const testUser = {
  code: 'test_wx_code_12345',
  userInfo: {
    nickName: '测试用户',
    avatarUrl: 'https://example.com/avatar.jpg',
    gender: 1,
    language: 'zh_CN',
    city: '北京',
    province: '北京',
    country: '中国'
  }
};

const testPoem = {
  title: '测试诗词',
  author_name: '测试诗人',
  dynasty_name: '唐',
  content: '测试诗词内容，春风得意马蹄疾。',
  translation: '这是测试诗词的白话译文。',
  appreciation: '这是测试诗词的赏析内容。',
  difficulty_level: 1
};

describe('🚀 诗词学堂后端API自动化测试', () => {
  let authToken = '';
  let userId = '';
  let poemId = '';
  let dbConnection;
  let redisClient;

  beforeAll(async () => {
    console.log('🔧 初始化测试环境...');

    // 初始化数据库连接
    try {
      dbConnection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'poetry'
      });
      console.log('✅ 数据库连接成功');
    } catch (error) {
      console.warn('⚠️ 数据库连接失败，将使用模拟数据测试:', error.message);
    }

    // 初始化Redis连接
    try {
      redisClient = redis.createClient({
        url: `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}`
      });
      await redisClient.connect();
      console.log('✅ Redis连接成功');
    } catch (error) {
      console.warn('⚠️ Redis连接失败，将跳过缓存测试:', error.message);
    }

    // 等待后端服务启动
    await new Promise(resolve => setTimeout(resolve, 2000));
  }, TEST_CONFIG.TIMEOUT);

  afterAll(async () => {
    console.log('🧹 清理测试环境...');

    // 清理数据库测试数据
    if (dbConnection) {
      try {
        await dbConnection.execute('DELETE FROM learning_records WHERE user_id = ?', [userId]);
        await dbConnection.execute('DELETE FROM users WHERE wx_openid LIKE ?', ['test_%']);
        await dbConnection.execute('DELETE FROM poems WHERE title LIKE ?', ['测试%']);
        console.log('✅ 测试数据清理完成');
        await dbConnection.end();
      } catch (error) {
        console.warn('⚠️ 数据库清理失败:', error.message);
      }
    }

    // 清理Redis测试数据
    if (redisClient) {
      try {
        await redisClient.del(`user:profile:${userId}`);
        await redisClient.quit();
        console.log('✅ Redis缓存清理完成');
      } catch (error) {
        console.warn('⚠️ Redis清理失败:', error.message);
      }
    }
  });

  describe('📊 基础健康检查', () => {
    test('✅ API服务健康检查', async () => {
      const response = await request(TEST_CONFIG.API_BASE)
        .get('/health')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('service');
      console.log('✅ 健康检查通过:', response.body);
    });

    test('✅ API根路径检查', async () => {
      const response = await request(TEST_CONFIG.API_BASE)
        .get('/')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('message');
      console.log('✅ 根路径检查通过:', response.body.message);
    });
  });

  describe('🔐 用户认证模块', () => {
    test('✅ 微信登录接口', async () => {
      const response = await request(TEST_CONFIG.API_BASE)
        .post('/api/auth/login')
        .send(testUser)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('code', 200);
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('tokens');
      expect(response.body.data.user).toHaveProperty('nickname', testUser.userInfo.nickName);

      authToken = response.body.data.tokens.accessToken;
      userId = response.body.data.user.id;

      console.log('✅ 微信登录成功:', response.body.data.user.nickname);
    });

    test('✅ 获取用户信息', async () => {
      expect(authToken).toBeTruthy();

      const response = await request(TEST_CONFIG.API_BASE)
        .get('/api/auth/user')
        .set('Authorization', `Bearer ${authToken}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('code', 200);
      expect(response.body.data).toHaveProperty('nickname', testUser.userInfo.nickName);
      console.log('✅ 获取用户信息成功:', response.body.data.nickname);
    });

    test('❌ 未授权访问测试', async () => {
      const response = await request(TEST_CONFIG.API_BASE)
        .get('/api/auth/user')
        .expect('Content-Type', /json/)
        .expect(401);

      expect(response.body).toHaveProperty('code', 401);
      console.log('✅ 未授权访问正确拦截');
    });

    test('❌ 无效Token测试', async () => {
      const response = await request(TEST_CONFIG.API_BASE)
        .get('/api/auth/user')
        .set('Authorization', 'Bearer invalid_token')
        .expect('Content-Type', /json/)
        .expect(401);

      expect(response.body).toHaveProperty('code', 401);
      console.log('✅ 无效Token正确拦截');
    });
  });

  describe('📚 诗词管理模块', () => {
    test('✅ 获取诗词列表', async () => {
      const response = await request(TEST_CONFIG.API_BASE)
        .get('/api/poems')
        .query({ page: 1, limit: 10 })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('code', 200);
      expect(response.body.data).toHaveProperty('list');
      expect(Array.isArray(response.body.data.list)).toBe(true);

      console.log('✅ 获取诗词列表成功:', response.body.data.list.length, '首诗词');
    });

    test('✅ 搜索诗词', async () => {
      const response = await request(TEST_CONFIG.API_BASE)
        .get('/api/poems/search')
        .query({ keyword: '静夜思', page: 1, limit: 5 })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('code', 200);
      expect(response.body.data).toHaveProperty('list');
      console.log('✅ 搜索诗词成功:', response.body.data.list.length, '首匹配诗词');
    });

    test('✅ 获取每日推荐', async () => {
      const response = await request(TEST_CONFIG.API_BASE)
        .get('/api/poems/daily/recommend')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('code', 200);
      expect(response.body.data).toHaveProperty('title');
      console.log('✅ 获取每日推荐成功:', response.body.data.title);
    });

    test('✅ 获取热门诗词', async () => {
      const response = await request(TEST_CONFIG.API_BASE)
        .get('/api/poems/popular')
        .query({ limit: 5 })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('code', 200);
      expect(response.body.data).toHaveProperty('list');
      console.log('✅ 获取热门诗词成功:', response.body.data.list.length, '首热门诗词');
    });

    test('✅ 诗词详情（如果有诗词ID）', async () => {
      // 先获取一首诗词的ID
      const listResponse = await request(TEST_CONFIG.API_BASE)
        .get('/api/poems')
        .query({ limit: 1 });

      if (listResponse.body.data.list.length > 0) {
        poemId = listResponse.body.data.list[0].id;

        const response = await request(TEST_CONFIG.API_BASE)
          .get(`/api/poems/${poemId}`)
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toHaveProperty('code', 200);
        expect(response.body.data).toHaveProperty('id', poemId);
        console.log('✅ 获取诗词详情成功:', response.body.data.title);
      } else {
        console.log('⚠️ 跳过诗词详情测试（数据库中没有诗词）');
      }
    });

    test('✅ 收藏/取消收藏诗词', async () => {
      if (poemId && authToken) {
        const response = await request(TEST_CONFIG.API_BASE)
          .post('/api/poems/favorite')
          .set('Authorization', `Bearer ${authToken}`)
          .send({ poemId })
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toHaveProperty('code', 200);
        console.log('✅ 收藏操作成功:', response.body.message);
      } else {
        console.log('⚠️ 跳过收藏测试（缺少诗词ID或认证Token）');
      }
    });

    test('✅ 获取收藏列表', async () => {
      if (authToken) {
        const response = await request(TEST_CONFIG.API_BASE)
          .get('/api/poems/favorites')
          .set('Authorization', `Bearer ${authToken}`)
          .query({ page: 1, limit: 10 })
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toHaveProperty('code', 200);
        expect(response.body.data).toHaveProperty('list');
        console.log('✅ 获取收藏列表成功:', response.body.data.list.length, '首收藏诗词');
      }
    });
  });

  describe('📖 学习记录模块', () => {
    test('✅ 开始学习诗词', async () => {
      if (poemId && authToken) {
        const response = await request(TEST_CONFIG.API_BASE)
          .post('/api/learning/start')
          .set('Authorization', `Bearer ${authToken}`)
          .send({ poemId })
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toHaveProperty('code', 200);
        console.log('✅ 开始学习成功:', response.body.message);
      } else {
        console.log('⚠️ 跳过开始学习测试（缺少诗词ID或认证Token）');
      }
    });

    test('✅ 更新学习进度', async () => {
      if (poemId && authToken) {
        const progressData = {
          poemId,
          step: 'reading',
          progress: 50,
          timeSpent: 300,
          completed: false
        };

        const response = await request(TEST_CONFIG.API_BASE)
          .put('/api/learning/progress')
          .set('Authorization', `Bearer ${authToken}`)
          .send(progressData)
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toHaveProperty('code', 200);
        console.log('✅ 更新学习进度成功:', response.body.message);
      }
    });

    test('✅ 获取学习统计', async () => {
      if (authToken) {
        const response = await request(TEST_CONFIG.API_BASE)
          .get('/api/learning/stats')
          .set('Authorization', `Bearer ${authToken}`)
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toHaveProperty('code', 200);
        expect(response.body.data).toHaveProperty('totalPoems');
        expect(response.body.data).toHaveProperty('learnedPoems');
        console.log('✅ 获取学习统计成功:', response.body.data);
      }
    });

    test('✅ 获取学习历史', async () => {
      if (authToken) {
        const response = await request(TEST_CONFIG.API_BASE)
          .get('/api/learning/history')
          .set('Authorization', `Bearer ${authToken}`)
          .query({ page: 1, limit: 10 })
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toHaveProperty('code', 200);
        expect(response.body.data).toHaveProperty('list');
        console.log('✅ 获取学习历史成功:', response.body.data.list.length, '条记录');
      }
    });
  });

  describe('👥 用户管理模块', () => {
    test('✅ 获取用户排行榜', async () => {
      const response = await request(TEST_CONFIG.API_BASE)
        .get('/api/users/leaderboard')
        .query({ type: 'points', limit: 10 })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('code', 200);
      expect(response.body.data).toHaveProperty('list');
      expect(Array.isArray(response.body.data.list)).toBe(true);
      console.log('✅ 获取排行榜成功:', response.body.data.list.length, '位用户');
    });

    test('✅ 更新用户积分（如果有权限）', async () => {
      // 这个接口可能需要管理员权限，这里做基本测试
      if (authToken) {
        const response = await request(TEST_CONFIG.API_BASE)
          .post('/api/users/points')
          .set('Authorization', `Bearer ${authToken}`)
          .send({ points: 10, reason: '测试奖励' })
          .expect('Content-Type', /json/);

        // 可能返回401（无权限）或200（成功）
        expect([200, 401, 403]).toContain(response.status);

        if (response.status === 200) {
          expect(response.body).toHaveProperty('code', 200);
          console.log('✅ 更新用户积分成功');
        } else {
          console.log('⚠️ 更新用户积分需要管理员权限（正常）');
        }
      }
    });
  });

  describe('🎮 游戏模块', () => {
    test('✅ 游戏得分提交', async () => {
      if (authToken) {
        const gameData = {
          gameType: 'feihua', // 飞花令
          score: 85,
          timeSpent: 120,
          correctAnswers: 8,
          totalQuestions: 10
        };

        const response = await request(TEST_CONFIG.API_BASE)
          .post('/api/games/play')
          .set('Authorization', `Bearer ${authToken}`)
          .send(gameData)
          .expect('Content-Type', /json/)
          .expect(200);

        expect(response.body).toHaveProperty('code', 200);
        console.log('✅ 游戏得分提交成功:', response.body.message);
      }
    });
  });

  describe('❌ 错误处理测试', () => {
    test('❌ 404错误处理', async () => {
      const response = await request(TEST_CONFIG.API_BASE)
        .get('/api/nonexistent')
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('code', 404);
      console.log('✅ 404错误处理正确');
    });

    test('❌ 无效参数处理', async () => {
      const response = await request(TEST_CONFIG.API_BASE)
        .get('/api/poems/search')
        .query({ page: -1, limit: 0 }) // 无效参数
        .expect('Content-Type', /json/);

      expect([400, 422]).toContain(response.status);
      console.log('✅ 无效参数处理正确');
    });

    test('❌ 缺少必需参数', async () => {
      const response = await request(TEST_CONFIG.API_BASE)
        .post('/api/auth/login')
        .send({}) // 缺少必需参数
        .expect('Content-Type', /json/);

      expect([400, 422]).toContain(response.status);
      console.log('✅ 缺少必需参数处理正确');
    });
  });

  describe('⚡ 性能测试', () => {
    test('⚡ API响应时间测试', async () => {
      const startTime = Date.now();

      await request(TEST_CONFIG.API_BASE)
        .get('/api/poems')
        .query({ limit: 10 })
        .expect(200);

      const responseTime = Date.now() - startTime;

      // API响应时间应该小于2秒
      expect(responseTime).toBeLessThan(2000);
      console.log(`⚡ API响应时间: ${responseTime}ms`);
    });

    test('⚡ 并发请求测试', async () => {
      const concurrentRequests = 10;
      const promises = [];

      const startTime = Date.now();

      for (let i = 0; i < concurrentRequests; i++) {
        promises.push(
          request(TEST_CONFIG.API_BASE)
            .get('/health')
            .expect(200)
        );
      }

      await Promise.all(promises);
      const totalTime = Date.now() - startTime;
      const avgTime = totalTime / concurrentRequests;

      console.log(`⚡ ${concurrentRequests}个并发请求平均响应时间: ${avgTime}ms`);
      expect(avgTime).toBeLessThan(1000); // 平均响应时间应小于1秒
    });
  });
});

// 运行测试的辅助函数
async function runTests() {
  console.log('🚀 开始运行后端API自动化测试...');

  try {
    // 动态导入并运行测试
    const { exec } = require('child_process');
    const { promisify } = require('util');
    const execAsync = promisify(exec);

    // 运行Jest测试
    const { stdout, stderr } = await execAsync('npm test -- --verbose --forceExit');

    console.log('✅ 测试完成！');
    console.log('📊 测试输出:');
    console.log(stdout);

    if (stderr) {
      console.log('⚠️ 测试警告:');
      console.log(stderr);
    }
  } catch (error) {
    console.error('❌ 测试执行失败:', error.message);
    process.exit(1);
  }
}

// 如果直接运行此文件，则执行测试
if (require.main === module) {
  runTests();
}

module.exports = { runTests };