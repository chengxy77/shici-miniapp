/**
 * 诗韵坠游戏后端API测试
 * 测试消除游戏机制和物理引擎数据
 */

const request = require('supertest');
const app = require('../../app');

const API_BASE = 'http://localhost:3001';

describe('诗韵坠游戏API测试', () => {
  describe('获取下落诗句 API', () => {
    test('✅ 获取简单难度诗句', async () => {
      const queryData = {
        difficulty: 'easy',
        category: 'poem',
        limit: 10,
        minLength: 5,
        maxLength: 10
      };

      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/poems')
        .query(queryData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('poems');
      expect(Array.isArray(response.body.data.poems)).toBe(true);
      expect(response.body.data.poems.length).toBeGreaterThan(0);

      if (response.body.data.poems.length > 0) {
        const poem = response.body.data.poems[0];
        expect(poem).toHaveProperty('id');
        expect(poem).toHaveProperty('content');
        expect(poem).toHaveProperty('displayText');
        expect(poem).toHaveProperty('difficulty');
        expect(typeof poem.content).toBe('string');
      }
    });

    test('✅ 获取特定类别诗句', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/poems')
        .query({
          difficulty: 'medium',
          category: 'ci', // 词
          limit: 5
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.poems.length).toBeGreaterThan(0);
    });

    test('✅ 处理无效的类别参数', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/poems')
        .query({ category: 'invalid', limit: 5 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('无效的类别参数');
    });

    test('✅ 处理超出范围的长度限制', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/poems')
        .query({
          difficulty: 'easy',
          minLength: 50, // 过大的最小长度
          maxLength: 100,
          limit: 5
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('验证诗句匹配 API', () => {
    test('✅ 验证有效匹配 - 下一句', async () => {
      const matchData = {
        fallingPoem: '床前明月光',
        inputPoem: '明月照我还',
        type: 'next', // 可以是 'prev' 或 'next'
        userId: 1
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/validate-match')
        .send(matchData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('isMatch');
      expect(response.body.data).toHaveProperty('matchType');
      expect(response.body.data).toHaveProperty('overlapChars');
      expect(response.body.data).toHaveProperty('similarity');
      expect(Array.isArray(response.body.data.overlapChars)).toBe(true);
    });

    test('✅ 验证有效匹配 - 上一句', async () => {
      const matchData = {
        fallingPoem: '明月照我还',
        inputPoem: '床前明月光',
        type: 'prev',
        userId: 1
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/validate-match')
        .send(matchData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.isMatch).toBe(true);
    });

    test('✅ 验证无效匹配', async () => {
      const matchData = {
        fallingPoem: '床前明月光',
        inputPoem: '春眠不觉晓',
        type: 'next',
        userId: 1
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/validate-match')
        .send(matchData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.isMatch).toBe(false);
      expect(response.body.data.overlapChars.length).toBe(0);
    });

    test('✅ 部分匹配处理', async () => {
      const matchData = {
        fallingPoem: '床前明月光',
        inputPoem: '明月何时有',
        type: 'related',
        userId: 1
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/validate-match')
        .send(matchData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('partialMatch');
      expect(response.body.data).toHaveProperty('similarity');
    });

    test('✅ 处理空字符串', async () => {
      const matchData = {
        fallingPoem: '',
        inputPoem: '床前明月光',
        type: 'next',
        userId: 1
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/validate-match')
        .send(matchData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('诗句内容不能为空');
    });
  });

  describe('记录消除数据 API', () => {
    test('✅ 记录成功消除', async () => {
      const eliminateData = {
        userId: 1,
        poemPairs: [
          {
            fallingId: 1,
            inputId: 2,
            fallingContent: '床前明月光',
            inputContent: '明月照我还',
            matchType: 'next',
            overlapChars: ['明', '月']
          }
        ],
        score: 100,
        combo: 1,
        level: 1,
        gameTime: 120,
        clearedLines: 1,
        powerUpsUsed: []
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/record-eliminate')
        .send(eliminateData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('消除记录保存成功');
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('totalScore');
      expect(response.body.data).toHaveProperty('newCombo');
    });

    test('✅ 记录连击消除', async () => {
      const eliminateData = {
        userId: 1,
        poemPairs: [
          { fallingId: 1, inputId: 2, matchType: 'next' },
          { fallingId: 3, inputId: 4, matchType: 'prev' }
        ],
        score: 300, // 包含连击奖励
        combo: 3,
        level: 2,
        gameTime: 180,
        clearedLines: 2,
        powerUpsUsed: ['hint']
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/record-eliminate')
        .send(eliminateData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.combo).toBe(3);
    });

    test('✅ 处理无效的分数', async () => {
      const eliminateData = {
        userId: 1,
        poemPairs: [],
        score: -100, // 负分
        combo: 0,
        level: 1,
        gameTime: 60
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/record-eliminate')
        .send(eliminateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('无效的分数');
    });
  });

  describe('游戏状态管理 API', () => {
    test('✅ 保存游戏会话', async () => {
      const sessionData = {
        userId: 1,
        gameState: {
          level: 3,
          score: 1500,
          combo: 5,
          linesCleared: 15,
          gameSpeed: 800,
          currentBlocks: 3,
          powerUps: ['freeze', 'double'],
          startTime: new Date(Date.now() - 300000).toISOString(), // 5分钟前开始
          isPaused: false
        }
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/session')
        .send(sessionData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('游戏会话保存成功');
      expect(response.body.data).toHaveProperty('sessionId');
    });

    test('✅ 恢复游戏会话', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/session')
        .query({ userId: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('gameState');

      if (response.body.data.gameState) {
        const gameState = response.body.data.gameState;
        expect(gameState).toHaveProperty('level');
        expect(gameState).toHaveProperty('score');
        expect(gameState).toHaveProperty('combo');
        expect(typeof gameState.level).toBe('number');
      }
    });

    test('✅ 结束游戏会话', async () => {
      const endData = {
        userId: 1,
        sessionId: 'test_session_' + Date.now(),
        finalScore: 2500,
        level: 5,
        totalEliminations: 25,
        maxCombo: 8,
        gameTime: 600, // 10分钟
        reason: 'game_over' // 'game_over', 'user_quit', 'completed'
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/end-session')
        .send(endData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('游戏会话结束成功');
      expect(response.body.data).toHaveProperty('statistics');
      expect(response.body.data).toHaveProperty('achievements');
    });
  });

  describe('排行榜 API', () => {
    test('✅ 获取高分排行榜', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/leaderboard')
        .query({ type: 'high_score', limit: 10, timeRange: 'all_time' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('rankings');
      expect(Array.isArray(response.body.data.rankings)).toBe(true);

      if (response.body.data.rankings.length > 0) {
        const ranking = response.body.data.rankings[0];
        expect(ranking).toHaveProperty('rank');
        expect(ranking).toHaveProperty('userId');
        expect(ranking).toHaveProperty('nickname');
        expect(ranking).toHaveProperty('highScore');
        expect(ranking).toHaveProperty('level');
        expect(ranking).toHaveProperty('maxCombo');
        expect(typeof ranking.highScore).toBe('number');
      }
    });

    test('✅ 获取连击排行榜', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/leaderboard')
        .query({ type: 'max_combo', limit: 5, timeRange: 'weekly' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.rankings)).toBe(true);

      if (response.body.data.rankings.length > 0) {
        const ranking = response.body.data.rankings[0];
        expect(ranking).toHaveProperty('maxCombo');
        expect(typeof ranking.maxCombo).toBe('number');
      }
    });

    test('✅ 获取等级排行榜', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/leaderboard')
        .query({ type: 'level', limit: 10 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.rankings)).toBe(true);
    });
  });

  describe('游戏统计 API', () => {
    test('✅ 获取用户游戏统计', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/stats')
        .query({ userId: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalGames');
      expect(response.body.data).toHaveProperty('highScore');
      expect(response.body.data).toHaveProperty('totalPlayTime');
      expect(response.body.data).toHaveProperty('averageScore');
      expect(response.body.data).toHaveProperty('totalEliminations');
      expect(response.body.data).toHaveProperty('maxCombo');
      expect(response.body.data).toHaveProperty('highestLevel');
      expect(typeof response.body.data.totalGames).toBe('number');
    });

    test('✅ 获取消除统计', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/elimination-stats')
        .query({ userId: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalEliminations');
      expect(response.body.data).toHaveProperty('nextMatches');
      expect(response.body.data).toHaveProperty('prevMatches');
      expect(response.body.data).toHaveProperty('relatedMatches');
      expect(response.body.data).toHaveProperty('averageOverlap');
    });

    test('✅ 获取学习进度', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/learning-progress')
        .query({ userId: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('poemsMastered');
      expect(response.body.data).toHaveProperty('connectionsLearned');
      expect(response.body.data).toHaveProperty('accuracy');
      expect(response.body.data).toHaveProperty('improvementRate');
    });
  });

  describe('道具系统 API', () => {
    test('✅ 获取可用道具列表', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/power-ups')
        .query({ userId: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('available');
      expect(response.body.data).toHaveProperty('owned');
      expect(Array.isArray(response.body.data.available)).toBe(true);
      expect(Array.isArray(response.body.data.owned)).toBe(true);

      if (response.body.data.available.length > 0) {
        const powerUp = response.body.data.available[0];
        expect(powerUp).toHaveProperty('id');
        expect(powerUp).toHaveProperty('name');
        expect(powerUp).toHaveProperty('description');
        expect(powerUp).toHaveProperty('effect');
        expect(powerUp).toHaveProperty('duration');
      }
    });

    test('✅ 使用道具', async () => {
      const useData = {
        userId: 1,
        powerUpId: 'freeze_time',
        sessionId: 'test_session_' + Date.now(),
        gameData: {
          level: 3,
          score: 800,
          combo: 2
        }
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/use-power-up')
        .send(useData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('effectApplied');
      expect(response.body.data).toHaveProperty('duration');
      expect(response.body.data).toHaveProperty('newGameState');
    });

    test('✅ 道具效果结束', async () => {
      const endData = {
        userId: 1,
        powerUpId: 'freeze_time',
        sessionId: 'test_session_' + Date.now()
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/end-power-up')
        .send(endData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('道具效果结束');
    });
  });

  describe('难度调整 API', () => {
    test('✅ 获取推荐难度', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/recommended-difficulty')
        .query({ userId: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('recommendedDifficulty');
      expect(response.body.data).toHaveProperty('reason');
      expect(response.body.data).toHaveProperty('currentPerformance');
      expect(['easy', 'medium', 'hard']).toContain(response.body.data.recommendedDifficulty);
    });

    test('✅ 调整游戏参数', async () => {
      const adjustData = {
        userId: 1,
        newDifficulty: 'hard',
        adjustParameters: {
          gameSpeed: 600,
          blockSize: 25,
          poemComplexity: 'high'
        }
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/adjust-difficulty')
        .send(adjustData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('newParameters');
      expect(response.body.data.newParameters.gameSpeed).toBe(600);
    });
  });

  describe('性能测试', () => {
    test('✅ 大量诗句获取性能', async () => {
      const startTime = Date.now();

      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/poems')
        .query({
          difficulty: 'medium',
          category: 'poem',
          limit: 100
        })
        .expect(200);

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      expect(response.body.data.poems.length).toBe(100);
      expect(responseTime).toBeLessThan(1500); // 应该在1.5秒内返回
    });

    test('✅ 并发匹配验证', async () => {
      const requests = Array(20).fill().map((_, index) =>
        request(API_BASE)
          .post('/api/games/poetry-drop/validate-match')
          .send({
            fallingPoem: `诗句${index}`,
            inputPoem: `下一句${index}`,
            type: 'next',
            userId: 1
          })
      );

      const startTime = Date.now();
      const responses = await Promise.all(requests);
      const endTime = Date.now();

      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });

      const totalTime = endTime - startTime;
      expect(totalTime).toBeLessThan(2000); // 20个并发请求应该在2秒内完成
    });
  });

  describe('错误处理测试', () => {
    test('✅ 处理不存在的用户ID', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-drop/stats')
        .query({ userId: 99999 })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('用户不存在');
    });

    test('✅ 处理无效的道具ID', async () => {
      const useData = {
        userId: 1,
        powerUpId: 'invalid_powerup',
        sessionId: 'test_session'
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/use-power-up')
        .send(useData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('无效的道具ID');
    });

    test('✅ 处理JSON格式错误', async () => {
      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/validate-match')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('✅ 处理缺失必要参数', async () => {
      const response = await request(API_BASE)
        .post('/api/games/poetry-drop/record-eliminate')
        .send({ userId: 1 }) // 缺少其他必要参数
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('缺少必要参数');
    });
  });
});