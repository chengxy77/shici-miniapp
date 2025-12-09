// 残句补全游戏页面
const poemCache = require('../poem-cache');

Page({
  data: {
    // 游戏状态
    gameStarted: false,
    currentLevel: 1,
    totalLevels: 10,
    score: 0,
    combo: 0,
    hints: 3,

    // 当前题目
    currentQuestion: null,
    userAnswers: [],
    selectedOption: -1,
    showOptions: false,
    canSubmit: false,
    showResult: false,
    isCorrect: false,
    lastScore: 0,
    resultMessage: '',

    // 题目库（从后台获取）
    questionBank: [],

    // 加载状态
    isLoading: false,
    loadError: null
  },

  onLoad: function () {
    console.log('残句补全游戏页面加载');
    this.loadPoemsFromServer();
  },

  // 从缓存加载诗词数据并转换为题目
  loadPoemsFromServer: function() {
    this.setData({
      isLoading: true,
      loadError: null
    });

    poemCache.getPoems().then(poems => {
      console.log('获取诗词数据成功:', poems);
      const questions = this.convertPoemsToQuestions(poems);
      this.setData({
        questionBank: questions,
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

  // 将诗词数据转换为题目格式
  convertPoemsToQuestions: function(poems) {
    const questions = [];

    poems.forEach(poem => {
      poem.lines.forEach((line, lineIndex) => {
        if (line.length >= 5) {
          // 为每句诗创建一个填空题
          const blankIndex = Math.floor(Math.random() * Math.min(line.length, 7)); // 避免选择标点符号
          const correctChar = line[blankIndex];

          questions.push({
            title: poem.title,
            author: poem.author || '未知',
            dynasty: poem.dynasty || '未知',
            content: [line],
            blanks: [[0, blankIndex]],
            correct: correctChar
          });
        }
      });
    });

    return questions.slice(0, 20); // 限制题目数量
  },

  // 开始游戏
  startGame: function() {
    if (this.data.questionBank.length === 0) {
      wx.showToast({
        title: '诗词数据加载中，请稍候',
        icon: 'none'
      });
      return;
    }

    this.setData({
      gameStarted: true,
      currentLevel: 1,
      score: 0,
      combo: 0,
      hints: 3
    });
    this.loadQuestion();
  },

  // 加载题目
  loadQuestion: function() {
    const questionIndex = (this.data.currentLevel - 1) % this.data.questionBank.length;
    const question = this.data.questionBank[questionIndex];

    // 生成显示内容（带空格）
    const displayContent = this.generateDisplayContent(question);

    // 生成选项
    const options = this.generateOptions(question.correct);

    this.setData({
      currentQuestion: {
        ...question,
        displayContent: displayContent,
        correctAnswer: this.getFullCorrectAnswer(question)
      },
      currentOptions: options,
      userAnswers: new Array(question.blanks.length).fill(''),
      selectedOption: -1,
      showOptions: true,
      canSubmit: false,
      showResult: false
    });
  },

  // 生成显示内容
  generateDisplayContent: function(question) {
    return question.content.map((line, lineIndex) => {
      return line.split('').map((char, charIndex) => {
        // 检查这个位置是否是空格
        const blankIndex = question.blanks.findIndex(
          (pos, idx) => pos[0] === lineIndex && pos[1] === charIndex
        );

        if (blankIndex !== -1) {
          return {
            isBlank: true,
            blankIndex: blankIndex,
            text: char
          };
        }

        return {
          isBlank: false,
          text: char
        };
      });
    });
  },

  // 生成选项
  generateOptions: function(correctChar) {
    const options = [correctChar];

    // 添加干扰项
    const distractors = '的一是了我不人在他有这个上们来到时大地为子中你说生国年着就那和要她出也得里后自以会家可下而过天去能对小多然于心学么之都好看起发当没成只如事把还用第样道想作种开美总从无情面最女但现前些所同日手又行意动方期它头经长儿回位分爱老因很给名法间斯知世什两次使身者被高已亲其进此话常与活正感';

    while (options.length < 4) {
      const randomChar = distractors[Math.floor(Math.random() * distractors.length)];
      if (!options.includes(randomChar)) {
        options.push(randomChar);
      }
    }

    // 随机排序
    return options.sort(() => Math.random() - 0.5);
  },

  // 获取完整正确答案
  getFullCorrectAnswer: function(question) {
    return question.content.join('，');
  },

  // 选择空格
  selectChar: function(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      selectedBlank: index
    });
  },

  // 选择选项
  selectOption: function(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      selectedOption: index,
      canSubmit: true
    });
  },

  // 使用提示
  useHint: function() {
    if (this.data.hints <= 0) return;

    const hints = this.data.hints - 1;
    this.setData({
      hints: hints,
      selectedOption: this.data.currentOptions.indexOf(this.data.currentQuestion.correct),
      canSubmit: true
    });

    wx.showToast({
      title: '已为你选中正确答案',
      icon: 'success'
    });
  },

  // 跳过问题
  skipQuestion: function() {
    this.setData({
      combo: 0,
      showResult: true,
      isCorrect: false,
      lastScore: 0,
      resultMessage: '跳过了这道题'
    });
  },

  // 提交答案
  submitAnswer: function() {
    if (!this.data.canSubmit || this.data.selectedOption === -1) return;

    const selectedChar = this.data.currentOptions[this.data.selectedOption];
    const isCorrect = selectedChar === this.data.currentQuestion.correct;

    let score = 0;
    let combo = this.data.combo;

    if (isCorrect) {
      combo += 1;
      score = 100 + (combo - 1) * 20; // 连击加分
      this.setData({
        combo: combo,
        score: this.data.score + score,
        resultMessage: `太棒了！${combo > 1 ? combo + '连击！' : ''}`
      });
    } else {
      combo = 0;
      this.setData({
        combo: combo,
        resultMessage: '再接再厉，继续努力！'
      });
    }

    this.setData({
      showResult: true,
      isCorrect: isCorrect,
      lastScore: score
    });
  },

  // 下一题
  nextQuestion: function() {
    const nextLevel = this.data.currentLevel + 1;

    if (nextLevel > this.data.totalLevels) {
      this.showGameResult();
    } else {
      this.setData({
        currentLevel: nextLevel,
        showResult: false
      });
      this.loadQuestion();
    }
  },

  // 显示游戏结果
  showGameResult: function() {
    wx.showModal({
      title: '游戏完成！',
      content: `最终得分：${this.data.score}分\n最高连击：${this.data.combo}`,
      showCancel: false,
      confirmText: '重新开始',
      success: () => {
        this.restartGame();
      }
    });
  },

  // 重新开始游戏
  restartGame: function() {
    this.setData({
      gameStarted: false,
      currentLevel: 1,
      score: 0,
      combo: 0,
      hints: 3,
      showResult: false
    });
  },

  onShareAppMessage: function () {
    return {
      title: '诗词填空游戏 - 考验你的诗词记忆',
      path: '/pages/game/fill/index'
    };
  }
});