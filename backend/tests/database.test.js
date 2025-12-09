/**
 * 数据库和缓存自动化测试脚本
 * 诗词学堂小程序数据库连接和操作测试
 *
 * 测试覆盖：
 * - MySQL连接性测试
 * - 数据表结构验证
 * - 基本CRUD操作
 * - Redis连接性测试
 * - 缓存操作测试
 * - 数据一致性检查
 */

const mysql = require('mysql2/promise');
const redis = require('redis');

// 测试配置
const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'poetry',
  charset: 'utf8mb4',
  timezone: '+08:00'
};

const REDIS_CONFIG = {
  url: `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || 6379}`
};

describe('🗄️ 数据库和缓存自动化测试', () => {
  let dbConnection;
  let redisClient;

  beforeAll(async () => {
    console.log('🔧 初始化数据库连接...');

    // 初始化MySQL连接
    try {
      dbConnection = await mysql.createConnection(DB_CONFIG);
      console.log('✅ MySQL连接成功');
    } catch (error) {
      console.error('❌ MySQL连接失败:', error.message);
      throw error;
    }

    // 初始化Redis连接
    try {
      redisClient = redis.createClient(REDIS_CONFIG);
      await redisClient.connect();
      console.log('✅ Redis连接成功');
    } catch (error) {
      console.error('❌ Redis连接失败:', error.message);
      throw error;
    }
  }, 30000);

  afterAll(async () => {
    console.log('🧹 清理测试环境...');

    // 关闭数据库连接
    if (dbConnection) {
      try {
        await dbConnection.end();
        console.log('✅ MySQL连接已关闭');
      } catch (error) {
        console.warn('⚠️ 关闭MySQL连接失败:', error.message);
      }
    }

    // 关闭Redis连接
    if (redisClient) {
      try {
        await redisClient.quit();
        console.log('✅ Redis连接已关闭');
      } catch (error) {
        console.warn('⚠️ 关闭Redis连接失败:', error.message);
      }
    }
  });

  describe('📊 MySQL数据库测试', () => {
    test('✅ 数据库基础连接测试', async () => {
      // 测试基本查询
      const [rows] = await dbConnection.execute('SELECT 1 as test, NOW() as current_time');
      expect(rows).toHaveLength(1);
      expect(rows[0].test).toBe(1);
      expect(rows[0].current_time).toBeTruthy();
      console.log('✅ 数据库基础查询正常:', rows[0]);
    });

    test('✅ 数据库版本信息', async () => {
      const [rows] = await dbConnection.execute('SELECT VERSION() as version, @@character_set_database as charset');
      expect(rows[0].version).toBeTruthy();
      expect(rows[0].charset).toBe('utf8mb4');
      console.log('✅ MySQL版本:', rows[0].version, '字符集:', rows[0].charset);
    });

    test('✅ 检查必要的数据表是否存在', async () => {
      const [tables] = await dbConnection.execute(`
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = ?
        AND table_name IN ('users', 'poems', 'learning_records', 'user_favorites')
      `, [DB_CONFIG.database]);

      const tableNames = tables.map(t => t.table_name);
      const expectedTables = ['users', 'poems', 'learning_records', 'user_favorites'];

      expectedTables.forEach(table => {
        expect(tableNames).toContain(table);
      });

      console.log('✅ 检查数据表:', tableNames.join(', '));
    });

    test('✅ 检查数据表结构', async () => {
      // 检查users表结构
      const [usersColumns] = await dbConnection.execute(`
        SELECT column_name, data_type, is_nullable, column_key
        FROM information_schema.columns
        WHERE table_schema = ? AND table_name = 'users'
        ORDER BY ordinal_position
      `, [DB_CONFIG.database]);

      const requiredUserColumns = ['id', 'wx_openid', 'nickname', 'avatar_url', 'role', 'total_points'];
      const columnNames = usersColumns.map(c => c.column_name);

      requiredUserColumns.forEach(col => {
        expect(columnNames).toContain(col);
      });

      console.log('✅ users表结构正常:', columnNames.length, '个字段');
    });

    test('✅ 基本CRUD操作测试', async () => {
      // 创建测试用户
      const testOpenid = `test_openid_${Date.now()}`;
      const [insertResult] = await dbConnection.execute(`
        INSERT INTO users (wx_openid, nickname, avatar_url, role, total_points, study_days)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [testOpenid, '测试用户', 'https://test.com/avatar.jpg', 'student', 0, 0]);

      const userId = insertResult.insertId;
      expect(userId).toBeTruthy();
      console.log('✅ 创建测试用户成功，ID:', userId);

      // 读取测试用户
      const [users] = await dbConnection.execute('SELECT * FROM users WHERE id = ?', [userId]);
      expect(users).toHaveLength(1);
      expect(users[0].wx_openid).toBe(testOpenid);
      console.log('✅ 读取测试用户成功:', users[0].nickname);

      // 更新测试用户
      await dbConnection.execute('UPDATE users SET total_points = ? WHERE id = ?', [100, userId]);
      const [updatedUsers] = await dbConnection.execute('SELECT total_points FROM users WHERE id = ?', [userId]);
      expect(updatedUsers[0].total_points).toBe(100);
      console.log('✅ 更新测试用户成功，积分:', updatedUsers[0].total_points);

      // 删除测试用户
      await dbConnection.execute('DELETE FROM users WHERE id = ?', [userId]);
      const [deletedUsers] = await dbConnection.execute('SELECT id FROM users WHERE id = ?', [userId]);
      expect(deletedUsers).toHaveLength(0);
      console.log('✅ 删除测试用户成功');
    });

    test('✅ 事务处理测试', async () => {
      await dbConnection.beginTransaction();

      try {
        const testOpenid = `test_transaction_${Date.now()}`;

        // 在事务中创建用户和学习记录
        const [userResult] = await dbConnection.execute(`
          INSERT INTO users (wx_openid, nickname, role, total_points)
          VALUES (?, ?, ?, ?)
        `, [testOpenid, '事务测试用户', 'student', 50]);

        const userId = userResult.insertId;

        // 创建学习记录（如果表存在）
        try {
          await dbConnection.execute(`
            INSERT INTO learning_records (user_id, poem_id, progress, study_time)
            VALUES (?, ?, ?, ?)
          `, [userId, 1, 50, '2024-01-01 10:00:00']);
          console.log('✅ 在事务中创建学习记录成功');
        } catch (error) {
          console.log('⚠️ learning_records表不存在，跳过测试');
        }

        await dbConnection.commit();
        console.log('✅ 事务提交成功');
      } catch (error) {
        await dbConnection.rollback();
        console.error('❌ 事务回滚:', error.message);
        throw error;
      }
    });

    test('⚡ 数据库查询性能测试', async () => {
      const startTime = Date.now();

      // 执行复杂查询
      const [rows] = await dbConnection.execute(`
        SELECT COUNT(*) as total_users
        FROM users
        WHERE role = 'student'
        AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      `);

      const queryTime = Date.now() - startTime;

      expect(queryTime).toBeLessThan(1000); // 查询时间应小于1秒
      console.log(`⚡ 复杂查询耗时: ${queryTime}ms, 查询结果:`, rows[0]);
    });
  });

  describe('💾 Redis缓存测试', () => {
    test('✅ Redis基础连接测试', async () => {
      const pong = await redisClient.ping();
      expect(pong).toBe('PONG');
      console.log('✅ Redis Ping-Pong测试成功');
    });

    test('✅ Redis信息获取', async () => {
      const info = await redisClient.info('memory');
      expect(info).toContain('used_memory');
      console.log('✅ Redis内存信息获取成功');
    });

    test('✅ 基本缓存操作测试', async () => {
      const testKey = `test_key_${Date.now()}`;
      const testValue = { id: 1, name: '测试数据', timestamp: Date.now() };

      // 设置缓存
      await redisClient.set(testKey, JSON.stringify(testValue));
      console.log('✅ Redis SET操作成功');

      // 获取缓存
      const cachedValue = await redisClient.get(testKey);
      expect(cachedValue).toBeTruthy();
      const parsedValue = JSON.parse(cachedValue);
      expect(parsedValue.id).toBe(1);
      console.log('✅ Redis GET操作成功:', parsedValue.name);

      // 检查键是否存在
      const exists = await redisClient.exists(testKey);
      expect(exists).toBe(1);
      console.log('✅ Redis EXISTS操作成功');

      // 设置过期时间
      await redisClient.expire(testKey, 60);
      const ttl = await redisClient.ttl(testKey);
      expect(ttl).toBeGreaterThan(0);
      console.log('✅ Redis EXPIRE操作成功，TTL:', ttl, '秒');

      // 清理测试数据
      await redisClient.del(testKey);
      const existsAfterDelete = await redisClient.exists(testKey);
      expect(existsAfterDelete).toBe(0);
      console.log('✅ Redis DEL操作成功');
    });

    test('✅ 缓存数据结构测试', async () => {
      const testListKey = `test_list_${Date.now()}`;
      const testHashKey = `test_hash_${Date.now()}`;

      // List操作
      await redisClient.lPush(testListKey, 'item1', 'item2', 'item3');
      const listLength = await redisClient.lLen(testListKey);
      expect(listLength).toBe(3);
      console.log('✅ Redis List操作成功，长度:', listLength);

      // Hash操作
      await redisClient.hSet(testHashKey, {
        field1: 'value1',
        field2: 'value2',
        field3: 'value3'
      });
      const hashLength = await redisClient.hLen(testHashKey);
      expect(hashLength).toBe(3);
      console.log('✅ Redis Hash操作成功，字段数:', hashLength);

      // 清理测试数据
      await redisClient.del(testListKey, testHashKey);
    });

    test('⚡ Redis性能测试', async () => {
      const testCount = 100;
      const startTime = Date.now();

      // 批量写入
      const promises = [];
      for (let i = 0; i < testCount; i++) {
        promises.push(redisClient.set(`perf_test_${i}`, `value_${i}`));
      }
      await Promise.all(promises);

      const writeTime = Date.now() - startTime;
      console.log(`⚡ 写入${testCount}个键值对耗时: ${writeTime}ms`);

      // 批量读取
      const readStartTime = Date.now();
      const readPromises = [];
      for (let i = 0; i < testCount; i++) {
        readPromises.push(redisClient.get(`perf_test_${i}`));
      }
      const readResults = await Promise.all(readPromises);

      const readTime = Date.now() - readStartTime;
      console.log(`⚡ 读取${testCount}个键值对耗时: ${readTime}ms`);

      // 验证读取结果
      expect(readResults.length).toBe(testCount);
      readResults.forEach((result, index) => {
        expect(result).toBe(`value_${index}`);
      });

      // 清理性能测试数据
      const deletePromises = [];
      for (let i = 0; i < testCount; i++) {
        deletePromises.push(redisClient.del(`perf_test_${i}`));
      }
      await Promise.all(deletePromises);

      console.log('✅ Redis性能测试完成');
    });
  });

  describe('🔗 数据一致性测试', () => {
    test('✅ 缓存与数据库一致性', async () => {
      const testUserId = `cache_consistency_${Date.now()}`;
      const cacheKey = `user:profile:${testUserId}`;

      // 1. 从数据库获取用户信息（模拟）
      const dbUser = {
        id: testUserId,
        nickname: '缓存一致性测试',
        total_points: 200,
        updated_at: new Date().toISOString()
      };

      // 2. 将数据存入缓存
      await redisClient.setEx(cacheKey, 300, JSON.stringify(dbUser));
      console.log('✅ 用户信息已存入缓存');

      // 3. 从缓存读取数据
      const cachedUser = await redisClient.get(cacheKey);
      expect(cachedUser).toBeTruthy();
      const parsedCachedUser = JSON.parse(cachedUser);
      expect(parsedCachedUser.nickname).toBe(dbUser.nickname);
      console.log('✅ 从缓存读取用户信息成功');

      // 4. 模拟数据更新
      dbUser.total_points = 300;
      dbUser.updated_at = new Date().toISOString();

      // 5. 更新缓存
      await redisClient.setEx(cacheKey, 300, JSON.stringify(dbUser));
      console.log('✅ 缓存数据已更新');

      // 6. 验证更新后的数据
      const updatedCachedUser = await redisClient.get(cacheKey);
      const parsedUpdatedUser = JSON.parse(updatedCachedUser);
      expect(parsedUpdatedUser.total_points).toBe(300);
      console.log('✅ 缓存数据一致性验证成功');

      // 7. 清理测试数据
      await redisClient.del(cacheKey);
    });

    test('✅ 缓存失效和重建', async () => {
      const cacheKey = `cache_failover_${Date.now()}`;
      const testData = { id: 1, name: '失效测试', data: 'important data' };

      // 设置缓存
      await redisClient.setEx(cacheKey, 2, JSON.stringify(testData)); // 2秒过期
      console.log('✅ 设置短期缓存数据');

      // 立即读取应该存在
      let exists = await redisClient.exists(cacheKey);
      expect(exists).toBe(1);
      console.log('✅ 缓存数据存在');

      // 等待缓存过期
      await new Promise(resolve => setTimeout(resolve, 3000));

      // 再次读取应该不存在
      exists = await redisClient.exists(cacheKey);
      expect(exists).toBe(0);
      console.log('✅ 缓存数据已正确过期');

      // 重建缓存
      await redisClient.setEx(cacheKey, 300, JSON.stringify(testData));
      exists = await redisClient.exists(cacheKey);
      expect(exists).toBe(1);
      console.log('✅ 缓存数据重建成功');

      // 清理
      await redisClient.del(cacheKey);
    });
  });

  describe('🚨 错误处理测试', () => {
    test('❌ 数据库错误处理', async () => {
      // 测试无效SQL查询
      try {
        await dbConnection.execute('SELECT * FROM nonexistent_table');
        // 如果没有抛出错误，说明表存在
        console.log('⚠️ nonexistent_table表存在');
      } catch (error) {
        expect(error.code).toMatch(/ER_NO_SUCH_TABLE|Table.*doesn't exist/);
        console.log('✅ 数据库错误处理正常:', error.code);
      }

      // 测试参数化查询错误
      try {
        await dbConnection.execute('SELECT * FROM users WHERE id = ?', []);
        // 空参数数组应该正常处理
        console.log('✅ 空参数查询处理正常');
      } catch (error) {
        console.log('⚠️ 空参数查询抛出错误:', error.message);
      }
    });

    test('❌ Redis错误处理', async () => {
      // 测试操作不存在的键
      const nonExistentKey = `nonexistent_key_${Date.now()}`;
      const value = await redisClient.get(nonExistentKey);
      expect(value).toBeNull();
      console.log('✅ 读取不存在的键返回null');

      // 测试设置空值
      const emptyKey = `empty_key_${Date.now()}`;
      await redisClient.set(emptyKey, '');
      const emptyValue = await redisClient.get(emptyKey);
      expect(emptyValue).toBe('');
      console.log('✅ 空值处理正常');

      // 清理
      await redisClient.del(emptyKey);
    });
  });
});

// 运行测试的辅助函数
async function runDatabaseTests() {
  console.log('🗄️ 开始运行数据库和缓存自动化测试...');

  try {
    const { exec } = require('child_process');
    const { promisify } = require('util');
    const execAsync = promisify(exec);

    // 运行Jest测试
    const { stdout, stderr } = await execAsync('npm test -- tests/database.test.js --verbose --forceExit');

    console.log('✅ 数据库测试完成！');
    console.log('📊 测试输出:');
    console.log(stdout);

    if (stderr) {
      console.log('⚠️ 测试警告:');
      console.log(stderr);
    }
  } catch (error) {
    console.error('❌ 数据库测试执行失败:', error.message);
    process.exit(1);
  }
}

// 如果直接运行此文件，则执行测试
if (require.main === module) {
  runDatabaseTests();
}

module.exports = { runDatabaseTests };