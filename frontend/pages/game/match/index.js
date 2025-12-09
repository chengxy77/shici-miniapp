// 诗词对战游戏页面
const poemCache = require('../poem-cache');

Page({
  data: {
    // 游戏状态
    gameStarted: false,
    gameMode: '', // 'ai' 或 'pvp'
    selectedMode: '',
    currentTurn: 'player', // 'player' 或 'opponent'

    // 游戏统计
    round: 1,
    timeLeft: 30,
    playerScore: 0,
    opponentScore: 0,
    currentScore: 0,
    hints: 3, // 提示次数

    // 对战内容
    playerPoem: '',
    opponentPoem: '',
    inputText: '',
    lastWord: '',
    canSubmit: false,
    poemHistory: [],
    historyScrollTop: 0,

    // 游戏结果
    showResult: false,
    winner: '',

    // 诗词数据库（从后台获取）
    poemDatabase: [],

    // 加载状态
    isLoading: false,
    loadError: null
  },

  onLoad: function () {
    console.log('诗词对战游戏页面加载');
    this.loadPoemsFromServer();
  },

  // 从缓存加载诗词数据
  loadPoemsFromServer: function() {
    this.setData({
      isLoading: true,
      loadError: null
    });

    poemCache.getPoems().then(poems => {
      console.log('获取诗词数据成功:', poems);
      this.setData({
        poemDatabase: poems,
        isLoading: false
      });
    }).catch(err => {
      console.error('获取诗词数据失败:', err);
      this.setData({
        loadError: '诗词数据加载失败',
        isLoading: false
      });
    });
  },

  // 选择游戏模式
  selectMode: function(e) {
    const mode = e.currentTarget.dataset.mode;
    this.setData({
      selectedMode: mode
    });
  },

  // 开始游戏
  startGame: function() {
    if (!this.data.selectedMode) return;

    this.setData({
      gameStarted: true,
      gameMode: this.data.selectedMode,
      currentTurn: 'player',
      round: 1,
      timeLeft: 30,
      playerScore: 0,
      opponentScore: 0,
      currentScore: 0,
      hints: 3, // 重置提示次数
      playerPoem: '',
      opponentPoem: '',
      lastWord: '',
      poemHistory: []
    });

    // 如果是AI对战，AI先手
    if (this.data.gameMode === 'ai') {
      this.setData({
        currentTurn: 'opponent'
      });
      setTimeout(() => {
        this.aiTurn();
      }, 2000);
    }

    this.startTimer();
  },

  // 输入框内容变化
  onInputChange: function(e) {
    const text = e.detail.value;
    this.setData({
      inputText: text,
      canSubmit: this.validateInput(text)
    });
  },

  // 验证输入
  validateInput: function(text) {
    if (!text || text.length < 5) return false;

    // 检查是否是有效的诗句
    for (let poem of this.data.poemDatabase) {
      if (poem.lines.includes(text)) {
        // 检查接龙规则
        if (this.data.lastWord) {
          return text[0] === this.data.lastWord;
        }
        return true;
      }
    }
    return false;
  },

  // 提交诗句
  submitPoem: function() {
    if (!this.data.canSubmit) return;

    const poem = this.data.inputText.trim();

    // 添加到历史记录
    this.addPoemToHistory('player', poem);

    // 更新分数
    const score = this.calculateScore(poem);
    this.setData({
      playerPoem: poem,
      playerScore: this.data.playerScore + score,
      currentScore: this.data.currentScore + score,
      lastWord: poem[poem.length - 1],
      inputText: '',
      canSubmit: false
    });

    // 检查游戏是否结束
    if (this.checkGameEnd()) {
      this.endGame();
      return;
    }

    // 切换到对手回合
    this.switchTurn();
  },

  // AI回合
  aiTurn: function() {
    if (this.data.gameMode !== 'ai' || this.data.currentTurn !== 'opponent') return;

    // 模拟AI思考时间
    setTimeout(() => {
      const aiPoem = this.getAIPoem();
      if (aiPoem) {
        // 添加到历史记录
        this.addPoemToHistory('opponent', aiPoem);

        // 更新分数
        const score = this.calculateScore(aiPoem);
        this.setData({
          opponentPoem: aiPoem,
          opponentScore: this.data.opponentScore + score,
          lastWord: aiPoem[aiPoem.length - 1]
        });

        // 检查游戏是否结束
        if (this.checkGameEnd()) {
          this.endGame();
          return;
        }
      }

      // 切换到玩家回合
      this.switchTurn();
    }, 1500 + Math.random() * 2000);
  },

  // 获取AI诗句
  getAIPoem: function() {
    const lastWord = this.data.lastWord;
    const availablePoems = [];

    // 查找匹配的诗句
    for (let poem of this.data.poemDatabase) {
      for (let line of poem.lines) {
        if (!lastWord || line[0] === lastWord) {
          // 避免重复使用
          const used = this.data.poemHistory.some(item => item.poem === line);
          if (!used) {
            availablePoems.push(line);
          }
        }
      }
    }

    if (availablePoems.length === 0) {
      // 如果没有匹配的诗句，返回任意诗句
      const allPoems = this.data.poemDatabase.flatMap(p => p.lines);
      const unused = allPoems.filter(p => !this.data.poemHistory.some(item => item.poem === p));
      return unused.length > 0 ? unused[Math.floor(Math.random() * unused.length)] : null;
    }

    // AI有一定概率选择最优解
    if (Math.random() < 0.7) {
      // 选择最优解（较长的诗句）
      return availablePoems.sort((a, b) => b.length - a.length)[0];
    } else {
      // 随机选择
      return availablePoems[Math.floor(Math.random() * availablePoems.length)];
    }
  },

  // 添加诗句到历史记录
  addPoemToHistory: function(player, poem) {
    const history = [...this.data.poemHistory, { player, poem }];
    this.setData({
      poemHistory: history,
      historyScrollTop: history.length * 100 // 滚动到最新位置
    });
  },

  // 计算分数
  calculateScore: function(poem) {
    let score = poem.length * 10; // 基础分数

    // 连击奖励
    if (this.data.round > 1) {
      score += (this.data.round - 1) * 5;
    }

    // 特殊诗句加分
    const specialPoems = ['床前明月光', '白日依山尽', '春眠不觉晓'];
    if (specialPoems.includes(poem)) {
      score += 50;
    }

    return score;
  },

  // 切换回合
  switchTurn: function() {
    const nextTurn = this.data.currentTurn === 'player' ? 'opponent' : 'player';
    this.setData({
      currentTurn: nextTurn,
      round: this.data.round + 1
    });

    // 如果切换到AI回合，自动进行
    if (nextTurn === 'opponent' && this.data.gameMode === 'ai') {
      setTimeout(() => {
        this.aiTurn();
      }, 1000);
    }
  },

  // 检查游戏是否结束
  checkGameEnd: function() {
    // 达到最大回合数
    if (this.data.round >= 10) {
      return true;
    }

    // 一方得分超过500
    if (this.data.playerScore >= 500 || this.data.opponentScore >= 500) {
      return true;
    }

    return false;
  },

  // 游戏结束
  endGame: function() {
    if (this.timer) {
      clearInterval(this.timer);
    }

    const winner = this.data.playerScore > this.data.opponentScore ? 'player' : 'opponent';
    this.setData({
      showResult: true,
      winner: winner
    });
  },

  // 开始计时器
  startTimer: function() {
    if (this.timer) {
      clearInterval(this.timer);
    }

    this.timer = setInterval(() => {
      if (this.data.timeLeft > 0) {
        this.setData({
          timeLeft: this.data.timeLeft - 1
        });
      } else {
        // 时间到，切换回合
        this.switchTurn();
        this.setData({
          timeLeft: 30
        });
      }
    }, 1000);
  },

  // 重新开始游戏
  restartGame: function() {
    this.setData({
      showResult: false,
      gameStarted: false,
      selectedMode: '',
      currentTurn: 'player',
      round: 1,
      timeLeft: 30,
      playerScore: 0,
      opponentScore: 0,
      currentScore: 0,
      playerPoem: '',
      opponentPoem: '',
      lastWord: '',
      poemHistory: []
    });

    if (this.timer) {
      clearInterval(this.timer);
    }
  },

  // 返回菜单
  backToMenu: function() {
    this.setData({
      showResult: false,
      gameStarted: false
    });

    if (this.timer) {
      clearInterval(this.timer);
    }
  },

  onUnload: function() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  },

  // 使用提示
  useHint: function() {
    if (this.data.hints <= 0) {
      wx.showToast({
        title: '提示次数已用完',
        icon: 'none',
        duration: 2000
      });
      return;
    }

    if (this.data.currentTurn !== 'player') {
      wx.showToast({
        title: '当前不是你的回合',
        icon: 'none',
        duration: 2000
      });
      return;
    }

    const hintPoem = this.getHintPoem();

    if (hintPoem) {
      // 减少提示次数
      const newHints = this.data.hints - 1;

      this.setData({
        inputText: hintPoem,
        canSubmit: this.validateInput(hintPoem),
        hints: newHints
      });

      const message = newHints > 0 ? `已为你找到提示诗句，剩余${newHints}次机会` : '已为你找到提示诗句，这是最后一次机会';

      wx.showToast({
        title: message,
        icon: 'success',
        duration: 2000
      });
    } else {
      const lastWord = this.data.lastWord;
      if (lastWord) {
        wx.showToast({
          title: `找不到以"${lastWord}"开头的诗句，换个词试试`,
          icon: 'none',
          duration: 3000
        });
      } else {
        wx.showToast({
          title: '暂无可用提示，直接输入任意诗词即可',
          icon: 'none',
          duration: 3000
        });
      }
    }
  },

  // 获取提示诗句
  getHintPoem: function() {
    const lastWord = this.data.lastWord;
    const availablePoems = [];

    // 遍历诗词数据库寻找匹配的诗句
    for (let poem of this.data.poemDatabase) {
      for (let line of poem.lines) {
        if (!lastWord || line[0] === lastWord) {
          // 避免重复使用已经在历史记录中的诗句
          const used = this.data.poemHistory.some(item => item.poem === line);
          if (!used) {
            availablePoems.push({
              text: line,
              poem: poem.title,
              author: poem.author
            });
          }
        }
      }
    }

    if (availablePoems.length > 0) {
      // 智能选择提示诗句
      // 优先选择较短、常见的诗句作为提示
      const sortedPoems = availablePoems.sort((a, b) => {
        // 优先选择较短的句子
        if (a.text.length !== b.text.length) {
          return a.text.length - b.text.length;
        }
        // 如果长度相同，按知名度排序（这里简化处理）
        return Math.random() - 0.5;
      });

      // 取前3个中的随机一个，增加提示的多样性
      const topChoices = sortedPoems.slice(0, Math.min(3, sortedPoems.length));
      return topChoices[Math.floor(Math.random() * topChoices.length)].text;
    }

    return null;
  },

  // 查找诗句数据库中的匹配项
  findPoemInDatabase: function(text) {
    for (let poem of this.data.poemDatabase) {
      for (let line of poem.lines) {
        if (line === text) {
          return poem;
        }
      }
    }
    return null;
  },

  onShareAppMessage: function () {
    return {
      title: '诗词对战 - 挑战你的诗词功底',
      path: '/pages/game/match/index'
    };
  }
});