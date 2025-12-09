// 诗词对战游戏 - 独立模块
const app = getApp();

Page({
  data: {
    // 游戏状态
    gamePhase: 'lobby', // lobby, waiting, battling, ended
    isRoomCreator: false,
    roomCode: '',
    roomId: null,

    // 房间信息
    roomInfo: {
      player1: null,
      player2: null,
      status: 'waiting'
    },

    // 对战数据
    currentRound: 1,
    totalRounds: 5,
    currentPlayer: 1,
    timeLeft: 10,
    timer: null,

    // 题目和选项
    currentPoem: null,
    question: '',
    options: [],
    correctAnswer: '',

    // 分数统计
    player1Score: 0,
    player2Score: 0,
    roundScores: [],

    // 道具系统
    availableProps: {
      skip: false,
      double: false,
      disturb: false
    },
    usedProps: {},

    // 用户信息
    userInfo: {},
    opponentInfo: {},

    // 实时数据
    realTimeData: {}
  },

  onLoad() {
    this.setData({
      userInfo: app.getUserInfo() || {}
    });
    this.generateRoomCode();
  },

  onUnload() {
    this.clearTimer();
    this.leaveRoom();
  },

  // 生成房间码
  generateRoomCode() {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    this.setData({ roomCode: code });
  },

  // 创建房间
  async createRoom() {
    try {
      this.setData({ isRoomCreator: true });

      const response = await wx.request({
        url: `${app.globalData.baseUrl}/games/battle/create-room`,
        method: 'POST',
        data: {
          room_code: this.data.roomCode,
          creator_id: this.data.userInfo.id || null
        }
      });

      if (response.statusCode === 200) {
        const room = response.data;
        this.setData({
          roomId: room.id,
          roomInfo: {
            ...this.data.roomInfo,
            player1: this.data.userInfo,
            status: 'waiting'
          },
          gamePhase: 'waiting'
        });

        // 监听房间变化
        this.startRoomMonitoring();
      }
    } catch (error) {
      console.error('创建房间失败:', error);
      this.showToast('创建房间失败，请重试', 'error');
    }
  },

  // 加入房间
  async joinRoom() {
    try {
      const response = await wx.request({
        url: `${app.globalData.baseUrl}/games/battle/join-room`,
        method: 'POST',
        data: {
          room_code: this.data.roomCode,
          player_id: this.data.userInfo.id || null
        }
      });

      if (response.statusCode === 200) {
        const room = response.data;
        this.setData({
          roomId: room.id,
          roomInfo: {
            player1: room.player1,
            player2: this.data.userInfo,
            status: 'battling'
          },
          opponentInfo: room.player1,
          gamePhase: 'battling'
        });

        this.startBattle();
      }
    } catch (error) {
      console.error('加入房间失败:', error);
      this.showToast('房间不存在或已满', 'error');
    }
  },

  // 随机匹配
  async randomMatch() {
    try {
      this.showToast('正在匹配对手...', 'loading');

      const response = await wx.request({
        url: `${app.globalData.baseUrl}/games/battle/random-match`,
        method: 'POST',
        data: {
          user_id: this.data.userInfo.id || null
        }
      });

      if (response.statusCode === 200) {
        const room = response.data;
        this.setData({
          roomId: room.id,
          roomCode: room.room_code,
          roomInfo: {
            player1: room.player1,
            player2: room.player2,
            status: 'battling'
          },
          opponentInfo: room.player1.id === this.data.userInfo.id ? room.player2 : room.player1,
          gamePhase: 'battling'
        });

        this.startBattle();
      }
    } catch (error) {
      console.error('匹配失败:', error);
      this.showToast('匹配失败，请重试', 'error');
    }
  },

  // 开始房间监听
  startRoomMonitoring() {
    // 这里应该使用WebSocket实时监听房间变化
    // 简化实现，使用定时轮询
    this.monitorRoom = setInterval(() => {
      this.checkRoomStatus();
    }, 2000);
  },

  // 检查房间状态
  async checkRoomStatus() {
    if (!this.data.roomId) return;

    try {
      const response = await wx.request({
        url: `${app.globalData.baseUrl}/games/battle/room-status`,
        method: 'GET',
        data: {
          room_id: this.data.roomId
        }
      });

      if (response.statusCode === 200) {
        const room = response.data;

        if (room.status === 'battling' && this.data.gamePhase === 'waiting') {
          this.setData({
            roomInfo: {
              player1: room.player1,
              player2: room.player2,
              status: 'battling'
            },
            opponentInfo: room.player2,
            gamePhase: 'battling'
          });

          clearInterval(this.monitorRoom);
          this.startBattle();
        }
      }
    } catch (error) {
      console.error('检查房间状态失败:', error);
    }
  },

  // 开始对战
  async startBattle() {
    this.setData({
      gamePhase: 'battling',
      currentRound: 1,
      player1Score: 0,
      player2Score: 0
    });

    await this.loadUserProps();
    this.loadNextQuestion();
  },

  // 加载用户道具
  async loadUserProps() {
    try {
      const response = await wx.request({
        url: `${app.globalData.baseUrl}/games/battle/user-props`,
        method: 'GET',
        data: {
          user_id: this.data.userInfo.id || null
        }
      });

      if (response.statusCode === 200) {
        this.setData({
          availableProps: response.data.props || {}
        });
      }
    } catch (error) {
      console.error('加载道具失败:', error);
    }
  },

  // 加载下一题
  async loadNextQuestion() {
    if (this.data.currentRound > this.data.totalRounds) {
      this.endBattle();
      return;
    }

    try {
      const response = await wx.request({
        url: `${app.globalData.baseUrl}/games/battle/next-question`,
        method: 'GET',
        data: {
          room_id: this.data.roomId,
          round: this.data.currentRound
        }
      });

      if (response.statusCode === 200) {
        const question = response.data;
        const options = this.shuffleOptions([
          question.correct_answer,
          question.wrong_option1,
          question.wrong_option2
        ]);

        this.setData({
          currentPoem: question.poem,
          question: question.question_text,
          options: options,
          correctAnswer: question.correct_answer,
          currentPlayer: question.current_player,
          timeLeft: 10
        });

        this.startRoundTimer();
      }
    } catch (error) {
      console.error('加载题目失败:', error);
      this.showToast('加载题目失败', 'error');
    }
  },

  // 打乱选项顺序
  shuffleOptions(options) {
    const shuffled = [...options];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  },

  // 选择答案
  async selectAnswer(e) {
    const answer = e.currentTarget.dataset.answer;

    if (this.data.currentPlayer !== (this.data.isRoomCreator ? 1 : 2)) {
      this.showToast('还没轮到你', 'warning');
      return;
    }

    this.clearTimer();

    const isCorrect = answer === this.data.correctAnswer;
    const scoreChange = isCorrect ? 10 : -5;

    // 发送答案到服务器
    try {
      await wx.request({
        url: `${app.globalData.baseUrl}/games/battle/submit-answer`,
        method: 'POST',
        data: {
          room_id: this.data.roomId,
          round: this.data.currentRound,
          answer: answer,
          is_correct: isCorrect,
          score_change: scoreChange,
          player_id: this.data.userInfo.id
        }
      });

      // 更新本地分数
      if (this.data.isRoomCreator) {
        this.setData({
          player1Score: this.data.player1Score + scoreChange
        });
      } else {
        this.setData({
          player2Score: this.data.player2Score + scoreChange
        });
      }

      // 显示结果
      this.showAnswerResult(isCorrect, answer);

      // 准备下一轮
      setTimeout(() => {
        this.setData({
          currentRound: this.data.currentRound + 1
        });
        this.loadNextQuestion();
      }, 2000);

    } catch (error) {
      console.error('提交答案失败:', error);
      this.showToast('提交失败，请重试', 'error');
    }
  },

  // 使用道具
  async useProp(e) {
    const propType = e.currentTarget.dataset.prop;

    if (!this.data.availableProps[propType]) {
      this.showToast('道具未解锁', 'warning');
      return;
    }

    if (this.data.usedProps[propType]) {
      this.showToast('本局已使用过该道具', 'warning');
      return;
    }

    try {
      await wx.request({
        url: `${app.globalData.baseUrl}/games/battle/use-prop`,
        method: 'POST',
        data: {
          room_id: this.data.roomId,
          prop_type: propType,
          player_id: this.data.userInfo.id
        }
      });

      const usedProps = { ...this.data.usedProps };
      usedProps[propType] = true;

      this.setData({ usedProps });

      // 道具效果
      switch (propType) {
        case 'skip':
          this.loadNextQuestion();
          this.showToast('跳过此题', 'success');
          break;
        case 'double':
          this.showToast('下一题得分翻倍', 'success');
          break;
        case 'disturb':
          this.showToast('干扰对手成功', 'success');
          break;
      }

    } catch (error) {
      console.error('使用道具失败:', error);
      this.showToast('使用道具失败', 'error');
    }
  },

  // 显示答案结果
  showAnswerResult(isCorrect, selectedAnswer) {
    const result = {
      isCorrect: isCorrect,
      selectedAnswer: selectedAnswer,
      correctAnswer: this.data.correctAnswer
    };

    // 显示结果动画
    this.setData({ answerResult: result });

    setTimeout(() => {
      this.setData({ answerResult: null });
    }, 2000);
  },

  // 开始回合计时
  startRoundTimer() {
    this.clearTimer();

    this.data.timer = setInterval(() => {
      let timeLeft = this.data.timeLeft - 1;

      this.setData({ timeLeft });

      if (timeLeft <= 0) {
        this.clearTimer();
        this.handleTimeout();
      }
    }, 1000);
  },

  // 处理超时
  async handleTimeout() {
    // 超时当作错误答案
    await this.request({
      url: `${app.globalData.baseUrl}/games/battle/submit-answer`,
      method: 'POST',
      data: {
        room_id: this.data.roomId,
        round: this.data.currentRound,
        answer: '',
        is_correct: false,
        score_change: -5,
        player_id: this.data.userInfo.id,
        is_timeout: true
      }
    });

    this.showAnswerResult(false, '');

    setTimeout(() => {
      this.setData({
        currentRound: this.data.currentRound + 1
      });
      this.loadNextQuestion();
    }, 2000);
  },

  // 结束对战
  async endBattle() {
    this.clearTimer();

    const winner = this.data.player1Score > this.data.player2Score ? 1 :
                   this.data.player1Score < this.data.player2Score ? 2 : 0;

    try {
      // 保存对战记录
      await wx.request({
        url: `${app.globalData.baseUrl}/games/battle/save-result`,
        method: 'POST',
        data: {
          room_id: this.data.roomId,
          player1_score: this.data.player1Score,
          player2_score: this.data.player2Score,
          winner: winner,
          player1_id: this.data.roomInfo.player1.id,
          player2_id: this.data.roomInfo.player2.id
        }
      });

    } catch (error) {
      console.error('保存对战结果失败:', error);
    }

    this.setData({
      gamePhase: 'ended',
      battleResult: {
        winner: winner,
        player1Score: this.data.player1Score,
        player2Score: this.data.player2Score
      }
    });
  },

  // 离开房间
  async leaveRoom() {
    if (this.data.monitorRoom) {
      clearInterval(this.data.monitorRoom);
    }

    if (this.data.roomId) {
      try {
        await wx.request({
          url: `${app.globalData.baseUrl}/games/battle/leave-room`,
          method: 'POST',
          data: {
            room_id: this.data.roomId,
            player_id: this.data.userInfo.id
          }
        });
      } catch (error) {
        console.error('离开房间失败:', error);
      }
    }
  },

  // 清除计时器
  clearTimer() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
      this.data.timer = null;
    }
  },

  // 复制房间码
  copyRoomCode() {
    wx.setClipboardData({
      data: this.data.roomCode,
      success: () => {
        this.showToast('房间码已复制', 'success');
      }
    });
  },

  // 再来一局
  playAgain() {
    this.setData({
      gamePhase: 'lobby',
      roomCode: '',
      roomId: null,
      roomInfo: { player1: null, player2: null, status: 'waiting' }
    });

    this.generateRoomCode();
  },

  // 返回大厅
  backToLobby() {
    this.setData({
      gamePhase: 'lobby',
      roomCode: '',
      roomId: null,
      roomInfo: { player1: null, player2: null, status: 'waiting' }
    });
  },

  // 返回首页
  backToHome() {
    this.leaveRoom();
    wx.navigateBack();
  },

  // 显示提示信息
  showToast(message, type = 'none') {
    wx.showToast({
      title: message,
      icon: type === 'success' ? 'success' : type === 'error' ? 'error' : 'none',
      duration: 2000
    });
  }
});