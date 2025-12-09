// Poetry Fill Game Page
const app = getApp();

Page({
  data: {
    // Game state
    gameState: 'waiting', // waiting, playing, paused, completed
    gameStarted: false,
    gameEnded: false,
    gameWon: false,
    currentQuestion: null,
    questionIndex: 0,
    currentIndex: 0,
    score: 0,
    totalQuestions: 10,
    correctAnswers: 0,
    correctCount: 0,
    accuracy: 0,
    accuracyRate: 0,
    progressPercent: 0,

    // Question data
    questions: [],
    userAnswer: '',
    options: [],
    selectedOption: null,
    isAnswering: false,
    showResult: false,
    isCorrect: false,

    // Timer
    timeLeft: 30,
    timerInterval: null,
    gameTime: 0,

    // Statistics
    highScore: 0,
    playCount: 0,
    starCount: 0,
    hintCount: 3,
    hintUsed: 0,
    errorCount: 0,

    // Difficulty
    selectedDifficulty: 'medium',
    difficultyText: '中级',

    // UI State
    showHintModal: false,
    hintContent: '',
    hintExplanation: '',
    showErrorBook: false,
    errorBook: [],
    masteredCount: 0,
    errorQuestions: [],

    // User stats
    userStats: {
      totalGames: 0,
      avgScore: 0,
      bestScore: 0,
      errorCount: 0
    },

    // Poetry database
    poetryDatabase: [
      {
        id: 1,
        title: '静夜思',
        author: '李白',
        dynasty: '唐',
        content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。',
        fillQuestions: [
          { question: '床前明月___', answer: '光', options: ['光', '明', '月', '前'] },
          { question: '疑是地上___', answer: '霜', options: ['霜', '上', '地', '雪'] },
          { question: '举头望明___', answer: '月', options: ['月', '头', '望', '明'] },
          { question: '低头思故___', answer: '乡', options: ['乡', '头', '思', '低'] }
        ]
      },
      {
        id: 2,
        title: '春晓',
        author: '孟浩然',
        dynasty: '唐',
        content: '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。',
        fillQuestions: [
          { question: '春眠不___晓', answer: '觉', options: ['觉', '眠', '春', '晓'] },
          { question: '处处闻啼___', answer: '鸟', options: ['鸟', '处', '闻', '啼'] },
          { question: '夜来风雨___', answer: '声', options: ['声', '雨', '风', '来'] },
          { question: '花落知多___', answer: '少', options: ['少', '花', '落', '知'] }
        ]
      },
      {
        id: 3,
        title: '登鹳雀楼',
        author: '王之涣',
        dynasty: '唐',
        content: '白日依山尽，黄河入海流。欲穷千里目，更上一层楼。',
        fillQuestions: [
          { question: '白日依山___', answer: '尽', options: ['尽', '日', '依', '山'] },
          { question: '黄河入海___', answer: '流', options: ['流', '河', '海', '入'] },
          { question: '欲穷千里___', answer: '目', options: ['目', '穷', '里', '千'] },
          { question: '更上一层___', answer: '楼', options: ['楼', '层', '上', '更'] }
        ]
      },
      {
        id: 4,
        title: '枫桥夜泊',
        author: '张继',
        dynasty: '唐',
        content: '月落乌啼霜满天，江枫渔火对愁眠。姑苏城外寒山寺，夜半钟声到客船。',
        fillQuestions: [
          { question: '月落乌啼霜___天', answer: '满', options: ['满', '天', '霜', '啼'] },
          { question: '江枫渔火对___眠', answer: '愁', options: ['愁', '眠', '火', '枫'] },
          { question: '姑苏城外寒山___', answer: '寺', options: ['寺', '城', '苏', '山'] },
          { question: '夜半钟声到客___', answer: '船', options: ['船', '客', '钟', '声'] }
        ]
      },
      {
        id: 5,
        title: '春江花月夜',
        author: '张若虚',
        dynasty: '唐',
        content: '春江潮水连海平，海上明月共潮生。滟滟随波千万里，何处春江无月明。',
        fillQuestions: [
          { question: '春江潮水连海___', answer: '平', options: ['平', '江', '潮', '海'] },
          { question: '海上明月共潮___', answer: '生', options: ['生', '月', '潮', '海'] },
          { question: '滟滟随波千万___', answer: '里', options: ['里', '波', '千', '万'] },
          { question: '何处春江无月___', answer: '明', options: ['明', '月', '江', '春'] }
        ]
      }
    ]
  },

  onLoad() {
    this.initGame();
    this.loadGameStats();
  },

  onUnload() {
    this.stopTimer();
  },

  onHide() {
    if (this.data.gameState === 'playing') {
      this.pauseGame();
    }
  },

  onShow() {
    if (this.data.gameState === 'paused') {
      this.resumeGame();
    }
  },

  // Initialize game
  initGame() {
    this.generateQuestions();
    this.setData({
      gameState: 'waiting'
    });
  },

  // Generate random questions
  generateQuestions() {
    const allQuestions = [];
    this.data.poetryDatabase.forEach(poem => {
      poem.fillQuestions.forEach(question => {
        allQuestions.push({
          ...question,
          poemTitle: poem.title,
          poemAuthor: poem.author,
          poemDynasty: poem.dynasty,
          fullContent: poem.content
        });
      });
    });

    // Shuffle and select questions
    const shuffled = allQuestions.sort(() => 0.5 - Math.random());
    const selectedQuestions = shuffled.slice(0, this.data.totalQuestions);

    this.setData({
      questions: selectedQuestions
    });
  },

  // Load game statistics
  async loadGameStats() {
    try {
      const response = await wx.request({
        url: `${app.globalData.baseUrl}/games/game-stats`,
        method: 'GET'
      });

      if (response.statusCode === 200 && response.data.poetryFill) {
        this.setData({
          highScore: response.data.poetryFill.highScore || 0,
          playCount: response.data.poetryFill.playCount || 0
        });
      }
    } catch (error) {
      console.error('Failed to load game stats:', error);
    }
  },

  // Start game
  startGame() {
    this.setData({
      gameStarted: true,
      gameState: 'playing',
      currentIndex: 0,
      questionIndex: 0,
      score: 0,
      correctAnswers: 0,
      accuracy: 0,
      gameEnded: false,
      gameWon: false,
      totalQuestions: 10,
      timeLeft: 30,
      hintCount: 3,
      hintUsed: 0,
      errorCount: 0,
      gameTime: 0,
      starCount: 0,
      progressPercent: 0,
      accuracyRate: 0,
      errorQuestions: [],
      userStats: {
        totalGames: 0,
        avgScore: 0,
        bestScore: 0,
        errorCount: 0
      }
    });

    this.loadNextQuestion();
    this.startTimer();
  },

  // Pause game
  pauseGame() {
    this.setData({
      gameState: 'paused'
    });
    this.stopTimer();
  },

  // Resume game
  resumeGame() {
    this.setData({
      gameState: 'playing'
    });
    this.startTimer();
  },

  // Load next question
  loadNextQuestion() {
    if (this.data.questionIndex >= this.data.questions.length) {
      this.endGame();
      return;
    }

    const question = this.data.questions[this.data.questionIndex];
    const shuffledOptions = [...question.options].sort(() => 0.5 - Math.random());

    this.setData({
      currentQuestion: question,
      options: shuffledOptions,
      selectedOption: null,
      userAnswer: '',
      isAnswering: false,
      showResult: false,
      timeLeft: 30
    });

    this.restartTimer();
  },

  // Start timer
  startTimer() {
    this.stopTimer();
    this.data.timerInterval = setInterval(() => {
      const newTimeLeft = this.data.timeLeft - 1;
      this.setData({
        timeLeft: newTimeLeft
      });

      if (newTimeLeft <= 0) {
        this.handleTimeout();
      }
    }, 1000);
  },

  // Restart timer
  restartTimer() {
    this.stopTimer();
    this.startTimer();
  },

  // Stop timer
  stopTimer() {
    if (this.data.timerInterval) {
      clearInterval(this.data.timerInterval);
      this.data.timerInterval = null;
    }
  },

  // Handle timeout
  handleTimeout() {
    this.stopTimer();
    this.showAnswerResult(false);
    setTimeout(() => {
      this.nextQuestion();
    }, 2000);
  },

  // Select option
  selectOption(e) {
    if (this.data.isAnswering || this.data.showResult) {
      return;
    }

    const selectedOption = e.currentTarget.dataset.option;
    this.setData({
      selectedOption,
      userAnswer: selectedOption,
      isAnswering: true
    });

    // Check answer after a short delay
    setTimeout(() => {
      this.checkAnswer();
    }, 500);
  },

  // Check answer
  checkAnswer() {
    const isCorrect = this.data.userAnswer === this.data.currentQuestion.answer;
    this.showAnswerResult(isCorrect);

    if (isCorrect) {
      this.setData({
        score: this.data.score + 10,
        correctAnswers: this.data.correctAnswers + 1
      });
    }

    // Auto next question after delay
    setTimeout(() => {
      this.nextQuestion();
    }, 1500);
  },

  // Show answer result
  showAnswerResult(isCorrect) {
    this.setData({
      showResult: true,
      isCorrect
    });

    // Show feedback
    if (isCorrect) {
      this.showToast('正确! +10分', 'success');
    } else {
      this.showToast(`错误! 正确答案是: ${this.data.currentQuestion.answer}`, 'error');
    }
  },

  // Next question
  nextQuestion() {
    const newIndex = this.data.questionIndex + 1;
    this.setData({
      questionIndex: newIndex
    });

    if (newIndex >= this.data.questions.length) {
      this.endGame();
    } else {
      this.loadNextQuestion();
    }
  },

  // End game
  endGame() {
    this.stopTimer();
    this.setData({
      gameState: 'completed'
    });

    const accuracy = Math.round((this.data.correctAnswers / this.data.questions.length) * 100);
    this.setData({
      accuracy
    });

    // Save game record
    this.saveGameRecord();

    // Show results
    setTimeout(() => {
      this.showGameResults();
    }, 1000);
  },

  // Save game record
  async saveGameRecord() {
    try {
      const userInfo = app.getUserInfo();
      await wx.request({
        url: `${app.globalData.baseUrl}/games/save-score`,
        method: 'POST',
        data: {
          game_type: 'poetry-fill',
          score: this.data.score,
          accuracy: this.data.accuracy,
          total_questions: this.data.totalQuestions,
          correct_answers: this.data.correctAnswers,
          user_id: userInfo?.id
        }
      });
    } catch (error) {
      console.error('Failed to save game record:', error);
    }
  },

  // Show game results
  showGameResults() {
    const newHighScore = Math.max(this.data.score, this.data.highScore);

    wx.showModal({
      title: '游戏完成',
      content: `最终得分: ${this.data.score}\n正确率: ${this.data.accuracy}%\n答对题数: ${this.data.correctAnswers}/${this.data.totalQuestions}\n最高分: ${newHighScore}`,
      showCancel: true,
      cancelText: '返回',
      confirmText: '再玩一次',
      success: (res) => {
        if (res.confirm) {
          this.restartGame();
        } else {
          wx.navigateBack();
        }
      }
    });
  },

  // Restart game
  restartGame() {
    this.generateQuestions();
    this.startGame();
  },

  // Show hint
  showHint() {
    if (this.data.showResult || this.data.isAnswering) {
      return;
    }

    wx.showModal({
      title: '提示',
      content: `这首诗是《${this.data.currentQuestion.poemTitle}》\n${this.data.currentQuestion.poemDynasty}·${this.data.currentQuestion.poemAuthor}\n\n${this.data.currentQuestion.fullContent}`,
      showCancel: false,
      confirmText: '知道了'
    });

    // Deduct points for using hint
    this.setData({
      score: Math.max(0, this.data.score - 5)
    });
  },

  // Show toast
  showToast(message, type = 'none') {
    wx.showToast({
      title: message,
      icon: type === 'success' ? 'success' : type === 'error' ? 'error' : 'none',
      duration: 1500
    });
  },

  // Skip question
  skipQuestion() {
    if (this.data.isAnswering || this.data.showResult) {
      return;
    }

    this.showAnswerResult(false);
    setTimeout(() => {
      this.nextQuestion();
    }, 1000);
  },

  // Back to home
  backToHome() {
    if (this.data.gameState === 'playing') {
      wx.showModal({
        title: '确认退出',
        content: '当前游戏进度将会丢失，确定要退出吗？',
        success: (res) => {
          if (res.confirm) {
            this.stopTimer();
            wx.navigateBack();
          }
        }
      });
    } else {
      wx.navigateBack();
    }
  },

  // Select difficulty
  selectDifficulty(e) {
    const level = e.currentTarget.dataset.level;
    const difficultyMap = {
      easy: '初级',
      medium: '中级',
      hard: '高级'
    };
    this.setData({
      selectedDifficulty: level,
      difficultyText: difficultyMap[level]
    });
  },

  // Load next question (for WXML compatibility)
  loadNextQuestion() {
    if (this.data.questionIndex >= this.data.questions.length) {
      this.endGame();
      return;
    }

    const question = this.data.questions[this.data.questionIndex];
    const shuffledOptions = [...question.options].sort(() => 0.5 - Math.random());

    this.setData({
      currentQuestion: {
        ...question,
        candidates: shuffledOptions.map(option => ({
          char: option,
          pinyin: '',
          used: false
        })),
        displayLines: this.formatQuestionDisplay(question),
        type: '诗词填空'
      },
      options: shuffledOptions,
      selectedOption: null,
      userAnswer: '',
      isAnswering: false,
      showResult: false,
      timeLeft: 30,
      progressPercent: Math.round((this.data.questionIndex / this.data.totalQuestions) * 100)
    });

    this.restartTimer();
  },

  // Format question for display
  formatQuestionDisplay(question) {
    const lines = [question.question];
    return lines.map(line => {
      return line.split('').map((char, index) => ({
        text: char,
        isBlank: char === '_',
        index: index,
        selected: false,
        selectedChar: '',
        hint: '',
        hintUsed: false
      }));
    });
  },

  // Handle blank tap
  onBlankTap(e) {
    // Placeholder for blank tap logic
    console.log('Blank tapped:', e.currentTarget.dataset.blankIndex);
  },

  // Handle candidate tap
  onCandidateTap(e) {
    // Placeholder for candidate tap logic
    console.log('Candidate tapped:', e.currentTarget.dataset.candidateIndex);
  },

  // Submit answer
  submitAnswer() {
    if (this.data.isAnswering || this.data.showResult) {
      return;
    }

    this.checkAnswer();
  },

  // Clear answer
  clearAnswer() {
    this.setData({
      selectedOption: null,
      userAnswer: '',
      isAnswering: false
    });
  },

  // Show error book
  showErrorBook() {
    this.setData({
      showErrorBook: true
    });
  },

  // Close error book
  closeErrorBook() {
    this.setData({
      showErrorBook: false
    });
  },

  // Close hint
  closeHint() {
    this.setData({
      showHintModal: false,
      hintContent: '',
      hintExplanation: ''
    });
  },

  // Use hint
  useHint() {
    if (this.data.hintCount <= 0) {
      this.showToast('提示次数已用完', 'warning');
      return;
    }

    this.setData({
      hintCount: this.data.hintCount - 1,
      hintContent: `正确答案是: ${this.data.currentQuestion.answer}`,
      showHintModal: true
    });
  },

  // Restart game
  restartGame() {
    this.generateQuestions();
    this.startGame();
  },

  // Review errors
  reviewErrors() {
    this.setData({
      showErrorBook: true
    });
  },

  // Back to menu
  backToMenu() {
    wx.navigateBack();
  }
});