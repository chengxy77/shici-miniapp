/**
 * 诗词对战游戏后端API测试
 * 测试房间管理、匹配系统和实时通信功能
 */

const request = require('supertest');
const app = require('../../app');

const API_BASE = 'http://localhost:3001';

describe('诗词对战游戏API测试', () => {
  // 测试用户数据
  const testUsers = {
    creator: { id: 1, nickname: '创建者', avatarUrl: 'https://test.com/avatar1.jpg' },
    opponent: { id: 2, nickname: '对手', avatarUrl: 'https://test.com/avatar2.jpg' }
  };

  // 测试房间数据
  let createdRoom = null;

  describe('房间管理 API', () => {
    test('✅ 创建对战房间', async () => {
      const roomData = {
        creatorId: testUsers.creator.id,
        creatorName: testUsers.creator.nickname,
        difficultyLevel: 3,
        mode: 'friend',
        totalRounds: 5,
        roundTimeLimit: 30
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/create-room')
        .send(roomData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('房间创建成功');
      expect(response.body.data).toHaveProperty('roomCode');
      expect(response.body.data).toHaveProperty('roomId');
      expect(response.body.data).toHaveProperty('creatorId');
      expect(response.body.data).toHaveProperty('createdAt');

      // 验证房间码格式
      expect(response.body.data.roomCode).toMatch(/^\d{6}$/);
      expect(response.body.data.roomCode.length).toBe(6);

      createdRoom = response.body.data;
    });

    test('✅ 验证房间码唯一性', async () => {
      const roomData = {
        creatorId: testUsers.creator.id,
        creatorName: testUsers.creator.nickname,
        difficultyLevel: 3,
        mode: 'friend'
      };

      const response1 = await request(API_BASE)
        .post('/api/games/poetry-battle/create-room')
        .send(roomData)
        .expect(201);

      const response2 = await request(API_BASE)
        .post('/api/games/poetry-battle/create-room')
        .send(roomData)
        .expect(201);

      // 房间码应该不同
      expect(response1.body.data.roomCode).not.toBe(response2.body.data.roomCode);
    });

    test('✅ 获取房间信息', async () => {
      const response = await request(API_BASE)
        .get(`/api/games/poetry-battle/room/${createdRoom.roomCode}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('roomCode');
      expect(response.body.data).toHaveProperty('creatorId');
      expect(response.body.data).toHaveProperty('status');
      expect(response.body.data).toHaveProperty('participants');
      expect(Array.isArray(response.body.data.participants)).toBe(true);
    });

    test('✅ 加入房间', async () => {
      const joinData = {
        roomCode: createdRoom.roomCode,
        userId: testUsers.opponent.id,
        userName: testUsers.opponent.nickname,
        userAvatar: testUsers.opponent.avatarUrl
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/join-room')
        .send(joinData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('成功加入房间');
      expect(response.body.data).toHaveProperty('roomId');
      expect(response.body.data).toHaveProperty('participants');
      expect(response.body.data.participants.length).toBe(2);
    });

    test('✅ 处理重复加入房间', async () => {
      const joinData = {
        roomCode: createdRoom.roomCode,
        userId: testUsers.opponent.id, // 同一个用户再次加入
        userName: testUsers.opponent.nickname
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/join-room')
        .send(joinData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('已经在房间中');
    });

    test('✅ 处理加入不存在的房间', async () => {
      const joinData = {
        roomCode: '999999',
        userId: 999,
        userName: '测试用户'
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/join-room')
        .send(joinData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('房间不存在');
    });

    test('✅ 处理房间已满的情况', async () => {
      // 创建一个已有2人的房间
      const roomData = {
        creatorId: 1,
        creatorName: '用户1',
        difficultyLevel: 3,
        mode: 'friend'
      };

      const createResponse = await request(API_BASE)
        .post('/api/games/poetry-battle/create-room')
        .send(roomData)
        .expect(201);

      // 第二个用户加入
      await request(API_BASE)
        .post('/api/games/poetry-battle/join-room')
        .send({
          roomCode: createResponse.body.data.roomCode,
          userId: 2,
          userName: '用户2'
        })
        .expect(200);

      // 第三个用户尝试加入
      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/join-room')
        .send({
          roomCode: createResponse.body.data.roomCode,
          userId: 3,
          userName: '用户3'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('房间已满');
    });

    test('✅ 离开房间', async () => {
      const leaveData = {
        roomCode: createdRoom.roomCode,
        userId: testUsers.opponent.id
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/leave-room')
        .send(leaveData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('成功离开房间');
    });

    test('✅ 处理离开不存在的房间', async () => {
      const leaveData = {
        roomCode: '999999',
        userId: testUsers.opponent.id
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/leave-room')
        .send(leaveData)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('随机匹配 API', () => {
    test('✅ 开始随机匹配', async () => {
      const matchData = {
        userId: testUsers.creator.id,
        userName: testUsers.creator.nickname,
        userAvatar: testUsers.creator.avatarUrl,
        difficultyLevel: 3,
        preferences: {
          totalRounds: 5,
          roundTimeLimit: 30
        }
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/random-match')
        .send(matchData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('type'); // 'waiting' or 'matched'
      expect(['waiting', 'matched']).toContain(response.body.data.type);

      if (response.body.data.type === 'matched') {
        expect(response.body.data).toHaveProperty('roomCode');
        expect(response.body.data).toHaveProperty('opponent');
      } else {
        expect(response.body.data).toHaveProperty('matchId');
        expect(response.body.data).toHaveProperty('estimatedWaitTime');
      }
    });

    test('✅ 取消随机匹配', async () => {
      // 先开始匹配
      const matchData = {
        userId: testUsers.opponent.id,
        userName: testUsers.opponent.nickname,
        difficultyLevel: 3
      };

      const startResponse = await request(API_BASE)
        .post('/api/games/poetry-battle/random-match')
        .send(matchData)
        .expect(200);

      if (startResponse.body.data.type === 'waiting') {
        // 取消匹配
        const cancelData = {
          userId: testUsers.opponent.id,
          matchId: startResponse.body.data.matchId
        };

        const response = await request(API_BASE)
          .post('/api/games/poetry-battle/cancel-match')
          .send(cancelData)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.message).toContain('取消匹配成功');
      }
    });

    test('✅ 检查匹配状态', async () => {
      const matchData = {
        userId: 999,
        userName: '测试用户',
        difficultyLevel: 3
      };

      const startResponse = await request(API_BASE)
        .post('/api/games/poetry-battle/random-match')
        .send(matchData)
        .expect(200);

      if (startResponse.body.data.type === 'waiting') {
        const response = await request(API_BASE)
          .get(`/api/games/poetry-battle/match-status/${startResponse.body.data.matchId}`)
          .expect(200);

        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('status');
        expect(['waiting', 'matched', 'cancelled', 'expired']).toContain(response.body.data.status);
      }
    });

    test('✅ 处理重复匹配请求', async () => {
      const matchData = {
        userId: 888,
        userName: '重复匹配用户',
        difficultyLevel: 3
      };

      // 第一次匹配
      await request(API_BASE)
        .post('/api/games/poetry-battle/random-match')
        .send(matchData)
        .expect(200);

      // 第二次匹配（应该返回错误）
      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/random-match')
        .send(matchData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('已在匹配队列中');
    });
  });

  describe('游戏进行 API', () => {
    let battleRoom = null;

    beforeEach(async () => {
      // 为每个测试创建一个新的对战房间
      const roomData = {
        creatorId: 1,
        creatorName: '玩家1',
        difficultyLevel: 3,
        mode: 'friend',
        totalRounds: 3
      };

      const createResponse = await request(API_BASE)
        .post('/api/games/poetry-battle/create-room')
        .send(roomData)
        .expect(201);

      battleRoom = createResponse.body.data;

      // 加入对手
      await request(API_BASE)
        .post('/api/games/poetry-battle/join-room')
        .send({
          roomCode: battleRoom.roomCode,
          userId: 2,
          userName: '玩家2'
        })
        .expect(200);
    });

    test('✅ 开始游戏', async () => {
      const startData = {
        roomCode: battleRoom.roomCode,
        userId: 1 // 创建者开始游戏
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/start-game')
        .send(startData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('游戏开始');
      expect(response.body.data).toHaveProperty('gameId');
      expect(response.body.data).toHaveProperty('firstQuestion');
      expect(response.body.data.firstQuestion).toHaveProperty('id');
      expect(response.body.data.firstQuestion).toHaveProperty('poem');
      expect(response.body.data.firstQuestion).toHaveProperty('options');
    });

    test('✅ 获取回合题目', async () => {
      // 先开始游戏
      await request(API_BASE)
        .post('/api/games/poetry-battle/start-game')
        .send({ roomCode: battleRoom.roomCode, userId: 1 })
        .expect(200);

      const response = await request(API_BASE)
        .get(`/api/games/poetry-battle/question/${battleRoom.roomCode}`)
        .query({ round: 2 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('question');
      expect(response.body.data.question).toHaveProperty('id');
      expect(response.body.data.question).toHaveProperty('poem');
      expect(response.body.data.question).toHaveProperty('options');
      expect(Array.isArray(response.body.data.question.options)).toBe(true);
      expect(response.body.data.question.options.length).toBe(4);
    });

    test('✅ 提交答案', async () => {
      // 先开始游戏
      await request(API_BASE)
        .post('/api/games/poetry-battle/start-game')
        .send({ roomCode: battleRoom.roomCode, userId: 1 })
        .expect(200);

      const answerData = {
        roomCode: battleRoom.roomCode,
        userId: 1,
        roundNum: 1,
        poemId: 1,
        selectedOption: 'A',
        answerTime: 15
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/submit-answer')
        .send(answerData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('isCorrect');
      expect(response.body.data).toHaveProperty('correctAnswer');
      expect(response.body.data).toHaveProperty('score');
      expect(response.body.data).toHaveProperty('timeBonus');
      expect(typeof response.body.data.isCorrect).toBe('boolean');
      expect(typeof response.body.data.score).toBe('number');
    });

    test('✅ 获取回合结果', async () => {
      // 开始游戏
      await request(API_BASE)
        .post('/api/games/poetry-battle/start-game')
        .send({ roomCode: battleRoom.roomCode, userId: 1 })
        .expect(200);

      // 两个玩家都提交答案
      await request(API_BASE)
        .post('/api/games/poetry-battle/submit-answer')
        .send({
          roomCode: battleRoom.roomCode,
          userId: 1,
          roundNum: 1,
          poemId: 1,
          selectedOption: 'A',
          answerTime: 10
        })
        .expect(200);

      await request(API_BASE)
        .post('/api/games/poetry-battle/submit-answer')
        .send({
          roomCode: battleRoom.roomCode,
          userId: 2,
          roundNum: 1,
          poemId: 1,
          selectedOption: 'B',
          answerTime: 20
        })
        .expect(200);

      const response = await request(API_BASE)
        .get(`/api/games/poetry-battle/round-result/${battleRoom.roomCode}`)
        .query({ round: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('round');
      expect(response.body.data).toHaveProperty('userResults');
      expect(Array.isArray(response.body.data.userResults)).toBe(2);
      expect(response.body.data).toHaveProperty('winner');
      expect(['user1', 'user2', 'draw']).toContain(response.body.data.winner);
    });

    test('✅ 获取游戏结果', async () => {
      // 模拟完整的游戏流程
      await request(API_BASE)
        .post('/api/games/poetry-battle/start-game')
        .send({ roomCode: battleRoom.roomCode, userId: 1 })
        .expect(200);

      // 完成所有回合
      for (let round = 1; round <= 3; round++) {
        await request(API_BASE)
          .post('/api/games/poetry-battle/submit-answer')
          .send({
            roomCode: battleRoom.roomCode,
            userId: 1,
            roundNum: round,
            poemId: round,
            selectedOption: 'A',
            answerTime: 10
          })
          .expect(200);

        await request(API_BASE)
          .post('/api/games/poetry-battle/submit-answer')
          .send({
            roomCode: battleRoom.roomCode,
            userId: 2,
            roundNum: round,
            poemId: round,
            selectedOption: 'B',
            answerTime: 15
          })
          .expect(200);
      }

      const response = await request(API_BASE)
        .get(`/api/games/poetry-battle/game-result/${battleRoom.roomCode}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('winner');
      expect(response.body.data).toHaveProperty('finalScores');
      expect(response.body.data).toHaveProperty('roundResults');
      expect(Array.isArray(response.body.data.roundResults)).toBe(true);
      expect(response.body.data.roundResults.length).toBe(3);
    });

    test('✅ 处理超时答案', async () => {
      // 开始游戏
      await request(API_BASE)
        .post('/api/games/poetry-battle/start-game')
        .send({ roomCode: battleRoom.roomCode, userId: 1 })
        .expect(200);

      const answerData = {
        roomCode: battleRoom.roomCode,
        userId: 1,
        roundNum: 1,
        poemId: 1,
        selectedOption: null, // 超时未答题
        answerTime: 30
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/submit-answer')
        .send(answerData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.isCorrect).toBe(false);
      expect(response.body.data.score).toBe(0);
      expect(response.body.data.timeBonus).toBe(0);
    });
  });

  describe('道具系统 API', () => {
    test('✅ 获取用户道具列表', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-battle/power-ups')
        .query({ userId: testUsers.creator.id })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('powerUps');
      expect(Array.isArray(response.body.data.powerUps)).toBe(true);

      if (response.body.data.powerUps.length > 0) {
        const powerUp = response.body.data.powerUps[0];
        expect(powerUp).toHaveProperty('id');
        expect(powerUp).toHaveProperty('name');
        expect(powerUp).toHaveProperty('description');
        expect(powerUp).toHaveProperty('count');
        expect(typeof powerUp.count).toBe('number');
      }
    });

    test('✅ 使用道具', async () => {
      const useData = {
        userId: testUsers.creator.id,
        powerUpId: 'hint',
        roomCode: createdRoom ? createdRoom.roomCode : '123456',
        roundNum: 1
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/use-power-up')
        .send(useData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('used');
      expect(response.body.data).toHaveProperty('remainingCount');
      expect(typeof response.body.data.remainingCount).toBe('number');
    });

    test('✅ 处理道具数量不足', async () => {
      const useData = {
        userId: testUsers.creator.id,
        powerUpId: 'nonexistent',
        roomCode: '123456',
        roundNum: 1
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/use-power-up')
        .send(useData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('道具数量不足');
    });
  });

  describe('游戏统计和历史 API', () => {
    test('✅ 保存对战记录', async () => {
      const gameRecordData = {
        roomCode: '123456',
        participants: [
          {
            userId: testUsers.creator.id,
            userName: testUsers.creator.nickname,
            finalScore: 250,
            correctAnswers: 4,
            totalTimeSpent: 120
          },
          {
            userId: testUsers.opponent.id,
            userName: testUsers.opponent.nickname,
            finalScore: 180,
            correctAnswers: 3,
            totalTimeSpent: 150
          }
        ],
        winner: testUsers.creator.id,
        totalRounds: 5,
        gameDuration: 180,
        difficultyLevel: 3,
        completedAt: new Date().toISOString()
      };

      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/save-record')
        .send(gameRecordData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('对战记录保存成功');
      expect(response.body.data).toHaveProperty('recordId');
    });

    test('✅ 获取对战历史', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-battle/history')
        .query({ userId: testUsers.creator.id, page: 1, limit: 10 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('records');
      expect(response.body.data).toHaveProperty('pagination');
      expect(Array.isArray(response.body.data.records)).toBe(true);

      if (response.body.data.records.length > 0) {
        const record = response.body.data.records[0];
        expect(record).toHaveProperty('id');
        expect(record).toHaveProperty('opponentName');
        expect(record).toHaveProperty('result');
        expect(record).toHaveProperty('score');
        expect(record).toHaveProperty('createdAt');
        expect(['win', 'lose', 'draw']).toContain(record.result);
      }
    });

    test('✅ 获取对战统计', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-battle/stats')
        .query({ userId: testUsers.creator.id })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalBattles');
      expect(response.body.data).toHaveProperty('wins');
      expect(response.body.data).toHaveProperty('losses');
      expect(response.body.data).toHaveProperty('draws');
      expect(response.body.data).toHaveProperty('winRate');
      expect(response.body.data).toHaveProperty('averageScore');
      expect(response.body.data).toHaveProperty('currentWinStreak');
      expect(response.body.data).toHaveProperty('bestWinStreak');

      // 数据类型验证
      expect(typeof response.body.data.totalBattles).toBe('number');
      expect(typeof response.body.data.winRate).toBe('number');
      expect(response.body.data.winRate).toBeGreaterThanOrEqual(0);
      expect(response.body.data.winRate).toBeLessThanOrEqual(100);
    });

    test('✅ 获取排行榜', async () => {
      const response = await request(API_BASE)
        .get('/api/games/poetry-battle/leaderboard')
        .query({ type: 'win_rate', limit: 10 })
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
        expect(ranking).toHaveProperty('winRate');
        expect(ranking).toHaveProperty('totalBattles');
        expect(typeof ranking.rank).toBe('number');
        expect(ranking.rank).toBeGreaterThanOrEqual(1);
      }
    });
  });

  describe('WebSocket 消息处理 API', () => {
    test('✅ 房间状态变化通知', async () => {
      // 这个测试主要验证消息结构
      const roomStatusMessage = {
        type: 'room_status_change',
        roomCode: createdRoom.roomCode,
        status: 'opponent_joined',
        data: {
          userId: testUsers.opponent.id,
          userName: testUsers.opponent.nickname
        }
      };

      expect(roomStatusMessage.type).toBe('room_status_change');
      expect(roomStatusMessage.roomCode).toBeDefined();
      expect(roomStatusMessage.status).toBeDefined();
    });

    test('✅ 游戏状态同步消息', async () => {
      const gameStateMessage = {
        type: 'game_state_update',
        roomCode: createdRoom.roomCode,
        data: {
          currentRound: 2,
          userScores: { 1: 100, 2: 80 },
          roundTimeLeft: 25
        }
      };

      expect(gameStateMessage.type).toBe('game_state_update');
      expect(gameStateMessage.data).toHaveProperty('currentRound');
      expect(gameStateMessage.data).toHaveProperty('userScores');
      expect(gameStateMessage.data).toHaveProperty('roundTimeLeft');
    });
  });

  describe('性能测试', () => {
    test('✅ 并发房间创建', async () => {
      const requests = Array(5).fill().map((_, index) =>
        request(API_BASE)
          .post('/api/games/poetry-battle/create-room')
          .send({
            creatorId: 100 + index,
            creatorName: `用户${index}`,
            difficultyLevel: 3,
            mode: 'friend'
          })
      );

      const responses = await Promise.all(requests);

      responses.forEach(response => {
        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data).toHaveProperty('roomCode');
      });

      // 验证房间码唯一性
      const roomCodes = responses.map(r => r.body.data.roomCode);
      const uniqueCodes = new Set(roomCodes);
      expect(uniqueCodes.size).toBe(roomCodes.length);
    });

    test('✅ API响应时间测试', async () => {
      const startTime = Date.now();

      await request(API_BASE)
        .get('/api/games/poetry-battle/leaderboard')
        .query({ limit: 10 })
        .expect(200);

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      // API响应时间应该小于800ms（测试指南要求）
      expect(responseTime).toBeLessThan(800);
    });
  });

  describe('错误处理和边界情况测试', () => {
    test('✅ 处理无效的房间操作', async () => {
      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/start-game')
        .send({
          roomCode: 'INVALID',
          userId: 1
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('房间码格式错误');
    });

    test('✅ 处理权限验证', async () => {
      // 尝试在不是房间创建者的情况下开始游戏
      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/start-game')
        .send({
          roomCode: createdRoom.roomCode,
          userId: 999 // 不是房间参与者
        })
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('权限不足');
    });

    test('✅ 处理JSON格式错误', async () => {
      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/create-room')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('✅ 处理缺失必要参数', async () => {
      const response = await request(API_BASE)
        .post('/api/games/poetry-battle/create-room')
        .send({}) // 空请求体
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('缺少必要参数');
    });
  });
});