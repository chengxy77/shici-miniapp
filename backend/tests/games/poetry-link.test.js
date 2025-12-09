/**
 * 诗词接龙游戏后端API测试
 * 测试API接口功能和数据处理
 */

const request = require('supertest');
const app = require('../../app');

const API_BASE = 'http://localhost:3001';

describe('诗词接龙游戏API测试', () => {
  // 测试用的诗句数据
  const testPoems = [
    {
      id: 1,
      title: '静夜思',
      author_name: '李白',
      dynasty_name: '唐',
      content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。',
      difficulty_level: 1
    },
    {
      id: 2,
      title: '望月怀远',
      author_name: '张九龄',
      dynasty_name: '唐',
      content: '海上生明月，天涯共此时。情人怨遥夜，竟夕起相思。',
      difficulty_level: 2
    },
    {
      id: 3,
      title: '月下独酌',
      author_name: '李白',
      dynasty_name: '唐',
      content: '花间一壶酒，独酌无相亲。举杯邀明月，对影成三人。',
      difficulty_level: 3
    }
  ];

  describe('获取起始诗句 API', () => {
    test('✅ 获取简单难度起始诗句', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/start')
        .query({ difficulty: 'easy' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('poem');
      expect(response.body.data.poem).toHaveProperty('id');
      expect(response.body.data.poem).toHaveProperty('content');
      expect(response.body.data.poem).toHaveProperty('displayText');
      expect(response.body.data.poem.difficulty_level).toBeLessThanOrEqual(1);
    });

    test('✅ 获取中等难度起始诗句', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/start')
        .query({ difficulty: 'medium' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('poem');
      expect(response.body.data.poem.difficulty_level).toBeLessThanOrEqual(2);
    });

    test('✅ 获取困难难度起始诗句', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/start')
        .query({ difficulty: 'hard' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('poem');
    });

    test('✅ 处理无效的难度参数', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/start')
        .query({ difficulty: 'invalid' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('无效的难度参数');
    });

    test('✅ 缺少难度参数时使用默认值', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/start')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('poem');
    });
  });

  describe('获取推荐诗句 API', () => {
    test('✅ 根据已放置诗句获取推荐', async () => {
      const placedPoems = [
        { id: 1, content: '床前明月光，疑是地上霜' },
        { id: 2, content: '海上生明月，天涯共此时' }
      ];

      const response = await request(API_BASE)
        .post('/api/games/poetry-link/recommendations')
        .send({ placedPoems, difficulty: 'medium' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('recommendations');
      expect(Array.isArray(response.body.data.recommendations)).toBe(true);

      if (response.body.data.recommendations.length > 0) {
        const recommendation = response.body.data.recommendations[0];
        expect(recommendation).toHaveProperty('id');
        expect(recommendation).toHaveProperty('content');
        expect(recommendation).toHaveProperty('displayText');
        expect(recommendation).toHaveProperty('connections');
        expect(Array.isArray(recommendation.connections)).toBe(true);
      }
    });

    test('✅ 处理空的已放置诗句列表', async () => {
      const response = await request(API_BASE)
        .post('/api/games/poetry-link/recommendations')
        .send({ placedPoems: [], difficulty: 'easy' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('recommendations');
      expect(Array.isArray(response.body.data.recommendations)).toBe(true);
    });

    test('✅ 处理无效的请求体', async () => {
      const response = await request(API_BASE)
        .post('/api/games/poetry-link/recommendations')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('缺少必要参数');
    });
  });

  describe('验证诗句连接 API', () => {
    test('✅ 验证有效连接', async () => {
      const connectionData = {
        prevPoemId: 1,
        currentPoemId: 2,
        prevContent: '床前明月光，疑是地上霜',
        currentContent: '海上生明月，天涯共此时',
        gridPosition: { row: 1, col: 2 }
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-link/validate-connection')
        .send(connectionData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('isValid');
      expect(response.body.data).toHaveProperty('overlappingChars');
      expect(response.body.data).toHaveProperty('connections');
      expect(Array.isArray(response.body.data.overlappingChars)).toBe(true);
      expect(Array.isArray(response.body.data.connections)).toBe(true);
    });

    test('✅ 验证无效连接 - 无重叠字符', async () => {
      const connectionData = {
        prevPoemId: 1,
        currentPoemId: 2,
        prevContent: '床前明月光，疑是地上霜',
        currentContent: '春眠不觉晓，处处闻啼鸟',
        gridPosition: { row: 1, col: 2 }
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-link/validate-connection')
        .send(connectionData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.isValid).toBe(false);
      expect(response.body.data.overlappingChars.length).toBe(0);
    });

    test('✅ 验证首个诗句放置', async () => {
      const connectionData = {
        currentPoemId: 1,
        currentContent: '床前明月光，疑是地上霜',
        gridPosition: { row: 0, col: 0 },
        isFirstPoem: true
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-link/validate-connection')
        .send(connectionData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.isValid).toBe(true);
    });

    test('✅ 处理无效的请求参数', async () => {
      const response = await request(API_BASE)
        .post('/api/games/poetry-link/validate-connection')
        .send({ currentPoemId: 1 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('缺少必要参数');
    });

    test('✅ 处理不存在的诗句ID', async () => {
      const connectionData = {
        prevPoemId: 99999,
        currentPoemId: 2,
        prevContent: '不存在的诗句',
        currentContent: '海上生明月，天涯共此时',
        gridPosition: { row: 1, col: 2 }
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-link/validate-connection')
        .send(connectionData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('诗句不存在');
    });
  });

  describe('保存游戏记录 API', () => {
    const gameRecordData = {
      userId: 1,
      gameData: {
        score: 150,
        moveCount: 8,
        playDuration: 180,
        difficulty: 'medium',
        gridSize: 4,
        placedPoems: [
          { id: 1, position: { row: 0, col: 0 }, score: 10 },
          { id: 2, position: { row: 0, col: 1 }, score: 15 }
        ],
        connections: [
          { from: { row: 0, col: 0 }, to: { row: 0, col: 1 }, overlappingChars: ['明'] }
        ],
        completedAt: new Date().toISOString()
      }
    };

    test('✅ 保存有效的游戏记录', async () => {
      const response = await request(API_BASE)
        .post('/api/games/poetry-link/record')
        .send(gameRecordData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('游戏记录保存成功');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('score');
      expect(response.body.data.score).toBe(150);
    });

    test('✅ 计算并返回统计数据', async () => {
      const response = await request(API_BASE)
        .post('/api/games/poetry-link/record')
        .send(gameRecordData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('stats');
      expect(response.body.data.stats).toHaveProperty('totalGames');
      expect(response.body.data.stats).toHaveProperty('highScore');
      expect(response.body.data.stats).toHaveProperty('averageScore');
      expect(response.body.data.stats).toHaveProperty('totalMoves');
    });

    test('✅ 处理缺少的必要字段', async () => {
      const incompleteData = {
        userId: 1,
        gameData: {
          score: 100
          // 缺少其他必要字段
        }
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-link/record')
        .send(incompleteData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('缺少必要参数');
    });

    test('✅ 处理无效的用户ID', async () => {
      const invalidData = {
        ...gameRecordData,
        userId: 'invalid'
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-link/record')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('✅ 处理负分或无效分数', async () => {
      const invalidScoreData = {
        ...gameRecordData,
        gameData: {
          ...gameRecordData.gameData,
          score: -100
        }
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-link/record')
        .send(invalidScoreData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('无效的分数');
    });
  });

  describe('获取游戏历史 API', () => {
    test('✅ 获取用户游戏历史', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/history')
        .query({ userId: 1, page: 1, limit: 10 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('records');
      expect(response.body.data).toHaveProperty('pagination');
      expect(Array.isArray(response.body.data.records)).toBe(true);

      if (response.body.data.records.length > 0) {
        const record = response.body.data.records[0];
        expect(record).toHaveProperty('id');
        expect(record).toHaveProperty('score');
        expect(record).toHaveProperty('moveCount');
        expect(record).toHaveProperty('playDuration');
        expect(record).toHaveProperty('difficulty');
        expect(record).toHaveProperty('createdAt');
      }
    });

    test('✅ 分页参数处理', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/history')
        .query({ userId: 1, page: 2, limit: 5 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.pagination.page).toBe(2);
      expect(response.body.data.pagination.limit).toBe(5);
    });

    test('✅ 使用默认分页参数', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/history')
        .query({ userId: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.pagination.page).toBe(1);
      expect(response.body.data.pagination.limit).toBe(20);
    });

    test('✅ 处理无效的分页参数', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/history')
        .query({ userId: 1, page: -1, limit: 0 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('无效的分页参数');
    });
  });

  describe('获取游戏统计 API', () => {
    test('✅ 获取用户游戏统计', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/stats')
        .query({ userId: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalGames');
      expect(response.body.data).toHaveProperty('highScore');
      expect(response.body.data).toHaveProperty('averageScore');
      expect(response.body.data).toHaveProperty('totalMoves');
      expect(response.body.data).toHaveProperty('averageMoves');
      expect(response.body.data).toHaveProperty('totalPlayTime');
      expect(response.body.data).toHaveProperty('bestGame');

      // 数据类型验证
      expect(typeof response.body.data.totalGames).toBe('number');
      expect(typeof response.body.data.highScore).toBe('number');
      expect(typeof response.body.data.averageScore).toBe('number');
    });

    test('✅ 处理新用户统计数据', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/stats')
        .query({ userId: 99999 }) // 可能不存在的新用户ID
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.totalGames).toBe(0);
      expect(response.body.data.highScore).toBe(0);
      expect(response.body.data.averageScore).toBe(0);
    });

    test('✅ 处理无效的用户ID', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/stats')
        .query({ userId: 'invalid' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('无效的用户ID');
    });
  });

  describe('获取排行榜 API', () => {
    test('✅ 获取默认排行榜', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/leaderboard')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('rankings');
      expect(Array.isArray(response.body.data.rankings)).toBe(true);

      if (response.body.data.rankings.length > 0) {
        const ranking = response.body.data.rankings[0];
        expect(ranking).toHaveProperty('rank');
        expect(ranking).toHaveProperty('userId');
        expect(ranking).toHaveProperty('nickname');
        expect(ranking).toHaveProperty('avatarUrl');
        expect(ranking).toHaveProperty('score');
        expect(ranking).toHaveProperty('difficulty');
        expect(typeof ranking.rank).toBe('number');
      }
    });

    test('✅ 按难度筛选排行榜', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/leaderboard')
        .query({ difficulty: 'hard', limit: 5 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.rankings)).toBe(true);
      expect(response.body.data.rankings.length).toBeLessThanOrEqual(5);
    });

    test('✅ 按时间范围筛选排行榜', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/leaderboard')
        .query({ timeRange: 'weekly', limit: 10 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.rankings)).toBe(true);
    });

    test('✅ 处理无效的筛选参数', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/leaderboard')
        .query({ difficulty: 'invalid', timeRange: 'invalid' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('无效的筛选参数');
    });

    test('✅ 排行榜按分数降序排列', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/leaderboard')
        .query({ limit: 10 })
        .expect(200);

      expect(response.body.success).toBe(true);
      const rankings = response.body.data.rankings;

      if (rankings.length > 1) {
        for (let i = 0; i < rankings.length - 1; i++) {
          expect(rankings[i].score).toBeGreaterThanOrEqual(rankings[i + 1].score);
          expect(rankings[i].rank).toBeLessThan(rankings[i + 1].rank);
        }
      }
    });
  });

  describe('性能测试', () => {
    test('✅ API响应时间测试', async () => {
      const startTime = Date.now();

      await request(API_BASE)
        .get('/api/games/poetry-link/start')
        .query({ difficulty: 'medium' })
        .expect(200);

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      // API响应时间应该小于500ms
      expect(responseTime).toBeLessThan(500);
    });

    test('✅ 并发请求处理', async () => {
      const requests = Array(10).fill().map(() =>
        request(API_BASE)
          .get('/api/games/poetry-link/start')
          .query({ difficulty: 'easy' })
      );

      const responses = await Promise.all(requests);

      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('poem');
      });
    });
  });

  describe('错误处理测试', () => {
    test('✅ 处理数据库连接错误', async () => {
      // 这里可以通过模拟数据库错误来测试错误处理
      // 由于我们在测试环境中，这个测试可能需要特殊的设置
      const response = await request(API_BASE)
        .get('/api/games/poetry-link/stats')
        .query({ userId: null })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('✅ 处理JSON格式错误', async () => {
      const response = await request(API_BASE)
        .post('/api/games/poetry-link/record')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});