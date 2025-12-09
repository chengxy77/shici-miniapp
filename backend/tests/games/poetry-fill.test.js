/**
 * 戏句补全游戏后端API测试
 * 测试填空题生成、答案验证和学习分析功能
 */

const request = require('supertest');
const app = require('../../app');

const API_BASE = 'http://localhost:3001';

describe('戏句补全游戏API测试', () => {
  describe('获取填空题目 API', () => {
    test('✅ 获取简单难度题目', async () => {
      const queryData = {
        difficulty: 'easy',
        gradeRange: 2,
        limit: 5
      };

      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/questions')
        .query(queryData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('questions');
      expect(Array.isArray(response.body.data.questions)).toBe(true);
      expect(response.body.data.questions.length).toBeGreaterThan(0);

      if (response.body.data.questions.length > 0) {
        const question = response.body.data.questions[0];
        expect(question).toHaveProperty('id');
        expect(question).toHaveProperty('poem');
        expect(question).toHaveProperty('blanks');
        expect(question).toHaveProperty('options');
        expect(Array.isArray(question.blanks)).toBe(true);
        expect(Array.isArray(question.options)).toBe(true);
      }
    });

    test('✅ 获取中等难度题目', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/questions')
        .query({ difficulty: 'medium', gradeRange: 4, limit: 10 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.questions.length).toBeGreaterThan(0);
    });

    test('✅ 处理无效难度参数', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/questions')
        .query({ difficulty: 'invalid', gradeRange: 4, limit: 5 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('无效的难度参数');
    });

    test('✅ 处理超出范围的年级参数', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/questions')
        .query({ difficulty: 'easy', gradeRange: 13, limit: 5 })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('验证答案 API', () => {
    test('✅ 验证正确答案', async () => {
      const answerData = {
        poemId: 1,
        questionId: 1,
        blankPositions: [0],
        answers: ['床'],
        questionText: '床前明月光',
        timeSpent: 15,
        hintUsed: false
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-fill/validate')
        .send(answerData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('isCorrect');
      expect(response.body.data).toHaveProperty('correctAnswers');
      expect(response.body.data).toHaveProperty('score');
      expect(response.body.data).toHaveProperty('explanation');
    });

    test('✅ 验证错误答案', async () => {
      const answerData = {
        poemId: 1,
        questionId: 1,
        blankPositions: [0],
        answers: ['窗'], // 错误答案
        questionText: '床前明月光',
        timeSpent: 10,
        hintUsed: false
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-fill/validate')
        .send(answerData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.isCorrect).toBe(false);
      expect(response.body.data.score).toBe(0);
    });

    test('✅ 处理多个空格的答案', async () => {
      const answerData = {
        poemId: 1,
        questionId: 1,
        blankPositions: [0, 2],
        answers: ['床', '地'],
        questionText: '__前明月光，疑是上__霜。',
        timeSpent: 20,
        hintUsed: true
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-fill/validate')
        .send(answerData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.correctAnswers)).toBe(true);
    });

    test('✅ 处理空答案', async () => {
      const answerData = {
        poemId: 1,
        questionId: 1,
        blankPositions: [0],
        answers: [''],
        questionText: '床前明月光',
        timeSpent: 30,
        hintUsed: false
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-fill/validate')
        .send(answerData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.isCorrect).toBe(false);
    });

    test('✅ 使用提示的扣分处理', async () => {
      const answerData = {
        poemId: 1,
        questionId: 1,
        blankPositions: [0],
        answers: ['床'],
        questionText: '床前明月光',
        timeSpent: 10,
        hintUsed: true
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-fill/validate')
        .send(answerData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.score).toBeLessThan(100); // 使用提示应该扣分
    });
  });

  describe('错题记录 API', () => {
    test('✅ 记录错题', async () => {
      const errorData = {
        userId: 1,
        poemId: 1,
        sentence: '床前明月光',
        blankPos: 0,
        wrongChar: '窗',
        correctChar: '床',
        hintUsed: false,
        timeSpent: 15,
        difficulty: 'easy'
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-fill/record-error')
        .send(errorData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('错题记录成功');
      expect(response.body.data).toHaveProperty('id');
    });

    test('✅ 获取用户错题列表', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/errors')
        .query({ userId: 1, page: 1, limit: 10 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('errors');
      expect(Array.isArray(response.body.data.errors)).toBe(true);

      if (response.body.data.errors.length > 0) {
        const error = response.body.data.errors[0];
        expect(error).toHaveProperty('id');
        expect(error).toHaveProperty('poemTitle');
        expect(error).toHaveProperty('sentence');
        expect(error).toHaveProperty('wrongChar');
        expect(error).toHaveProperty('correctChar');
        expect(error).toHaveProperty('createdAt');
      }
    });

    test('✅ 获取错题统计分析', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/error-analysis')
        .query({ userId: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalErrors');
      expect(response.body.data).toHaveProperty('commonMistakes');
      expect(response.body.data).toHaveProperty('improvementRate');
      expect(response.body.data).toHaveProperty('difficultyDistribution');
      expect(Array.isArray(response.body.data.commonMistakes)).toBe(true);
    });
  });

  describe('学习进度 API', () => {
    test('✅ 保存学习进度', async () => {
      const progressData = {
        userId: 1,
        sessionId: 'session_' + Date.now(),
        questions: [
          {
            questionId: 1,
            poemId: 1,
            isCorrect: true,
            timeSpent: 15,
            hintUsed: false,
            difficulty: 'easy'
          },
          {
            questionId: 2,
            poemId: 2,
            isCorrect: false,
            timeSpent: 25,
            hintUsed: true,
            difficulty: 'medium'
          }
        ],
        totalScore: 85,
        totalTimeSpent: 120,
        accuracy: 0.8,
        completedAt: new Date().toISOString()
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-fill/progress')
        .send(progressData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('学习进度保存成功');
      expect(response.body.data).toHaveProperty('sessionId');
    });

    test('✅ 获取用户学习统计', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/stats')
        .query({ userId: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalQuestions');
      expect(response.body.data).toHaveProperty('correctAnswers');
      expect(response.body.data).toHaveProperty('accuracy');
      expect(response.body.data).toHaveProperty('averageTimePerQuestion');
      expect(response.body.data).toHaveProperty('totalTimeSpent');
      expect(response.body.data).toHaveProperty('studyDays');
      expect(typeof response.body.data.accuracy).toBe('number');
    });

    test('✅ 获取学习历史', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/history')
        .query({ userId: 1, page: 1, limit: 10 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('sessions');
      expect(Array.isArray(response.body.data.sessions)).toBe(true);

      if (response.body.data.sessions.length > 0) {
        const session = response.body.data.sessions[0];
        expect(session).toHaveProperty('sessionId');
        expect(session).toHaveProperty('totalScore');
        expect(session).toHaveProperty('accuracy');
        expect(session).toHaveProperty('questionsCount');
        expect(session).toHaveProperty('completedAt');
      }
    });
  });

  describe('推荐题目 API', () => {
    test('✅ 获取个性化推荐题目', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/recommendations')
        .query({
          userId: 1,
          difficulty: 'medium',
          gradeRange: 4,
          limit: 5,
          basedOnErrors: true
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('recommendations');
      expect(Array.isArray(response.body.data.recommendations)).toBe(true);
    });

    test('✅ 基于错题的推荐', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/recommendations')
        .query({
          userId: 1,
          difficulty: 'easy',
          basedOnErrors: true,
          focusOnWeakAreas: true
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('recommendations');
      expect(response.body.data).toHaveProperty('focusAreas');
    });
  });

  describe('难度调整 API', () => {
    test('✅ 获取用户能力评估', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/ability-assessment')
        .query({ userId: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('currentLevel');
      expect(response.body.data).toHaveProperty('recommendedDifficulty');
      expect(response.body.data).toHaveProperty('strengthAreas');
      expect(response.body.data).toHaveProperty('weakAreas');
      expect(Array.isArray(response.body.data.strengthAreas)).toBe(true);
    });

    test('✅ 更新用户难度等级', async () => {
      const updateData = {
        userId: 1,
        newDifficulty: 'hard',
        reason: 'accuracy_improvement',
        performance: {
          recentAccuracy: 0.9,
          averageTime: 12,
          completedQuestions: 20
        }
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-fill/update-difficulty')
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('updatedDifficulty');
      expect(response.body.data.updatedDifficulty).toBe('hard');
    });
  });

  describe('排行榜 API', () => {
    test('✅ 获取正确率排行榜', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/leaderboard')
        .query({ type: 'accuracy', limit: 10, timeRange: 'weekly' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('rankings');
      expect(Array.isArray(response.body.data.rankings)).toBe(true);

      if (response.body.data.rankings.length > 0) {
        const ranking = response.body.data.rankings[0];
        expect(ranking).toHaveProperty('rank');
        expect(ranking).toHaveProperty('userId');
        expect(ranking).toHaveProperty('nickname');
        expect(ranking).toHaveProperty('accuracy');
        expect(ranking).toHaveProperty('totalQuestions');
      }
    });

    test('✅ 获取学习时长排行榜', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/leaderboard')
        .query({ type: 'study_time', limit: 5, timeRange: 'monthly' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data.rankings)).toBe(true);
    });
  });

  describe('性能测试', () => {
    test('✅ 批量题目获取性能', async () => {
      const startTime = Date.now();

      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/questions')
        .query({ difficulty: 'medium', gradeRange: 4, limit: 50 })
        .expect(200);

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      expect(response.body.data.questions.length).toBe(50);
      expect(responseTime).toBeLessThan(1000); // 应该在1秒内返回
    });

    test('✅ 并发答案验证', async () => {
      const requests = Array(10).fill().map((_, index) =>
        request(API_BASE)
          .post('/api/games/poetry-fill/validate')
          .send({
            poemId: 1,
            questionId: index,
            blankPositions: [0],
            answers: ['床'],
            questionText: '床前明月光',
            timeSpent: 15,
            hintUsed: false
          })
      );

      const responses = await Promise.all(requests);

      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('isCorrect');
      });
    });
  });

  describe('错误处理测试', () => {
    test('✅ 处理不存在的题目ID', async () => {
      const answerData = {
        poemId: 99999,
        questionId: 99999,
        blankPositions: [0],
        answers: ['床'],
        questionText: '不存在的题目',
        timeSpent: 10,
        hintUsed: false
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-fill/validate')
        .send(answerData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('题目不存在');
    });

    test('✅ 处理无效的用户ID', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-fill/stats')
        .query({ userId: 'invalid' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('✅ 处理JSON格式错误', async () => {
      const response = await request(API_BASE)
        .post('/api/games/poetry-fill/validate')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});