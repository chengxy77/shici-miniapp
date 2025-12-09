// Poetry Drop Game Page
const app = getApp();

Page({
  data: {
    // Game configuration
    config: {
      gravity: 0.5,
      dropSpeed: 2,
      score: 0,
      lives: 3,
      level: 1,
      basketWidth: 80,
      basketHeight: 20,
      poetryWidth: 120,
      poetryHeight: 40
    },

    // Game state
    gameState: 'waiting', // waiting, playing, paused, gameover
    isPaused: false,
    isGameOver: false,

    // Canvas configuration
    canvasWidth: 300,
    canvasHeight: 400,

    // Basket position
    basketX: 150,
    basketY: 360,

    // Current poem
    currentPoem: {
      title: '',
      author: '',
      dynasty: '',
      content: '',
      targetPart: ''
    },

    // Falling poetry parts
    fallingPoetry: [],

    // Time control
    lastTime: 0,
    animationId: null,

    // High score
    highScore: 0,
    playCount: 0,
    maxCombo: 0,
    currentCombo: 0,

    // Particle effects
    particles: [],

    // UI state
    soundEnabled: true,
    showToast: false,
    toastMessage: '',
    isNewRecord: false,
    starCount: 0,

    // Poetry library
    poems: [
      {
        title: '静夜思',
        author: '李白',
        dynasty: '唐',
        content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。',
        lines: ['床前明月光', '疑是地上霜', '举头望明月', '低头思故乡']
      },
      {
        title: '春晓',
        author: '孟浩然',
        dynasty: '唐',
        content: '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。',
        lines: ['春眠不觉晓', '处处闻啼鸟', '夜来风雨声', '花落知多少']
      },
      {
        title: '登鹳雀楼',
        author: '王之涣',
        dynasty: '唐',
        content: '白日依山尽，黄河入海流。欲穷千里目，更上一层楼。',
        lines: ['白日依山尽', '黄河入海流', '欲穷千里目', '更上一层楼']
      },
      {
        title: '枫桥夜泊',
        author: '张继',
        dynasty: '唐',
        content: '月落乌啼霜满天，江枫渔火对愁眠。姑苏城外寒山寺，夜半钟声到客船。',
        lines: ['月落乌啼霜满天', '江枫渔火对愁眠', '姑苏城外寒山寺', '夜半钟声到客船']
      }
    ],

    currentPoemIndex: 0,
    currentLineIndex: 0
  },

  onLoad() {
    this.initGame();
    this.loadGameStats();
  },

  onReady() {
    // Create canvas context
    this.ctx = wx.createCanvasContext('gameCanvas');
    this.gameLoop();
  },

  onUnload() {
    this.stopGame();
  },

  onHide() {
    if (this.data.gameState === 'playing') {
      this.pauseGame();
    }
  },

  onShow() {
    if (this.data.isPaused) {
      this.resumeGame();
    }
  },

  // Initialize game
  initGame() {
    // Get system info
    const systemInfo = wx.getSystemInfoSync();
    const screenWidth = systemInfo.windowWidth;

    // Calculate canvas size
    const canvasWidth = Math.min(screenWidth - 40, 300);
    const canvasHeight = Math.min(systemInfo.windowHeight - 200, 400);

    this.setData({
      canvasWidth,
      canvasHeight,
      basketX: canvasWidth / 2,
      basketY: canvasHeight - 40
    });

    // Initialize touch events
    this.initTouchEvents();
  },

  // Load game statistics
  async loadGameStats() {
    try {
      const response = await wx.request({
        url: `${app.globalData.baseUrl}/games/game-stats`,
        method: 'GET'
      });

      if (response.statusCode === 200 && response.data.poetryDrop) {
        this.setData({
          highScore: response.data.poetryDrop.highScore || 0,
          playCount: response.data.poetryDrop.playCount || 0,
          maxCombo: response.data.poetryDrop.maxCombo || 0
        });
      }
    } catch (error) {
      console.error('Failed to load game stats:', error);
    }
  },

  // Initialize touch events
  initTouchEvents() {
    this.touchStartX = 0;
    this.touchStartTime = 0;
  },

  // Start game
  startGame() {
    this.setData({
      gameState: 'playing',
      isPaused: false,
      isGameOver: false,
      score: 0,
      lives: 3,
      level: 1,
      currentCombo: 0,
      fallingPoetry: [],
      particles: []
    });

    this.currentPoemIndex = 0;
    this.currentLineIndex = 0;
    this.generateNewPoetry();
    this.lastTime = Date.now();
    this.gameLoop();
  },

  // Pause game
  pauseGame() {
    this.setData({
      gameState: 'paused',
      isPaused: true
    });
  },

  // Resume game
  resumeGame() {
    this.setData({
      gameState: 'playing',
      isPaused: false
    });
    this.lastTime = Date.now();
    this.gameLoop();
  },

  // Stop game
  stopGame() {
    if (this.data.animationId) {
      cancelAnimationFrame(this.data.animationId);
    }
    this.setData({
      gameState: 'gameover',
      isGameOver: true
    });
  },

  // Generate new falling poetry
  generateNewPoetry() {
    const poem = this.data.poems[this.currentPoemIndex];
    const line = poem.lines[this.currentLineIndex];

    // Randomly select character to display
    const showIndex = Math.floor(Math.random() * line.length);
    const char = line[showIndex];

    const newPoetry = {
      x: Math.random() * (this.data.canvasWidth - this.data.poetryWidth),
      y: -this.data.poetryHeight,
      text: char,
      speed: this.data.dropSpeed + this.data.level * 0.5,
      poemId: this.currentPoemIndex,
      lineIndex: this.currentLineIndex,
      charIndex: showIndex,
      opacity: 1
    };

    this.setData({
      fallingPoetry: [...this.data.fallingPoetry, newPoetry],
      currentPoem: {
        title: poem.title,
        author: poem.author,
        dynasty: poem.dynasty,
        content: line,
        targetPart: char
      }
    });

    // Update next poem index
    this.currentLineIndex++;
    if (this.currentLineIndex >= poem.lines.length) {
      this.currentPoemIndex = (this.currentPoemIndex + 1) % this.data.poems.length;
      this.currentLineIndex = 0;
    }
  },

  // Main game loop
  gameLoop() {
    if (this.data.gameState !== 'playing') {
      return;
    }

    const currentTime = Date.now();
    const deltaTime = currentTime - this.lastTime;

    // Update game state
    this.update(deltaTime);

    // Render screen
    this.render();

    // Continue to next frame
    this.setData({
      animationId: requestAnimationFrame(() => this.gameLoop())
    });
  },

  // Update game state
  update(deltaTime) {
    // Update falling poetry positions
    const updatedPoetry = this.data.fallingPoetry.map(poetry => ({
      ...poetry,
      y: poetry.y + poetry.speed
    })).filter(poetry => {
      // Check if out of screen
      if (poetry.y > this.data.canvasHeight) {
        // Lose a life
        this.handleMissedPoetry();
        return false;
      }
      return true;
    });

    // Check collisions
    this.checkCollisions(updatedPoetry);

    // Update particle effects
    const updatedParticles = this.data.particles.map(particle => ({
      ...particle,
      x: particle.x + particle.vx,
      y: particle.y + particle.vy,
      life: particle.life - 2
    })).filter(particle => particle.life > 0);

    this.setData({
      fallingPoetry: updatedPoetry,
      particles: updatedParticles
    });

    // Generate new poetry periodically
    if (Math.random() < 0.02 + this.data.level * 0.005) {
      this.generateNewPoetry();
    }

    // Level up check
    if (this.data.score > 0 && this.data.score % 50 === 0) {
      this.levelUp();
    }
  },

  // Check collisions
  checkCollisions(poetryArray) {
    poetryArray.forEach((poetry, index) => {
      // Check if colliding with basket
      if (this.isColliding(poetry)) {
        this.handleCatch(poetry);
        // Remove caught poetry
        poetryArray.splice(index, 1);
      }
    });
  },

  // Collision detection
  isColliding(poetry) {
    return (
      poetry.x < this.data.basketX + this.data.config.basketWidth &&
      poetry.x + this.data.poetryWidth > this.data.basketX &&
      poetry.y < this.data.basketY + this.data.config.basketHeight &&
      poetry.y + this.data.poetryHeight > this.data.basketY
    );
  },

  // Handle catch
  handleCatch(poetry) {
    // Add score
    const points = 10 * this.data.level;
    const newScore = this.data.score + points;
    const newCombo = this.data.currentCombo + 1;

    // Create particle effects
    this.createParticles(poetry.x + this.data.poetryWidth / 2, poetry.y);

    this.setData({
      score: newScore,
      currentCombo: Math.max(newCombo, this.data.maxCombo)
    });

    // Show score hint
    this.showToast(`+${points}分!`, 'success');
  },

  // Handle missed poetry
  handleMissedPoetry() {
    const newLives = this.data.lives - 1;
    this.setData({
      lives: newLives,
      currentCombo: 0
    });

    if (newLives <= 0) {
      this.gameOver();
    } else {
      this.showToast('失去一个生命!', 'error');
      this.shakeScreen();
    }
  },

  // Create particle effects
  createParticles(x, y) {
    const newParticles = [];
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      newParticles.push({
        x,
        y,
        vx: Math.cos(angle) * 3,
        vy: Math.sin(angle) * 3,
        life: 100,
        color: `hsl(${Math.random() * 360}, 70%, 50%)`
      });
    }
    this.setData({
      particles: [...this.data.particles, ...newParticles]
    });
  },

  // Screen shake effect
  shakeScreen() {
    const canvas = this.canvasElement;
    if (canvas) {
      canvas.style.animation = 'shake 0.3s';
      setTimeout(() => {
        canvas.style.animation = '';
      }, 300);
    }
  },

  // Level up
  levelUp() {
    const newLevel = this.data.level + 1;
    this.setData({
      level: newLevel,
      dropSpeed: this.data.dropSpeed + 0.5
    });
    this.showToast(`升级到第${newLevel}级!`, 'success');
  },

  // Game over
  gameOver() {
    this.stopGame();

    // Update high score
    const newHighScore = Math.max(this.data.score, this.data.highScore);
    const newMaxCombo = Math.max(this.data.currentCombo, this.data.maxCombo);

    // Save game record
    this.saveGameRecord({
      score: this.data.score,
      level: this.data.level,
      highScore: newHighScore,
      maxCombo: newMaxCombo,
      playCount: this.data.playCount + 1
    });

    this.setData({
      highScore: newHighScore,
      maxCombo: newMaxCombo,
      playCount: this.data.playCount + 1
    });

    // Show game over dialog
    wx.showModal({
      title: '游戏结束',
      content: `最终得分: ${this.data.score}\n最高分: ${newHighScore}\n最大连击: ${newMaxCombo}`,
      showCancel: true,
      cancelText: '返回',
      confirmText: '重新开始',
      success: (res) => {
        if (res.confirm) {
          this.restartGame();
        } else {
          wx.navigateBack();
        }
      }
    });
  },

  // Save game record
  async saveGameRecord(record) {
    try {
      const userInfo = app.getUserInfo();
      await wx.request({
        url: `${app.globalData.baseUrl}/games/save-score`,
        method: 'POST',
        data: {
          game_type: 'poetry-drop',
          score: record.score,
          level: record.level,
          combo: record.maxCombo,
          user_id: userInfo?.id
        }
      });
    } catch (error) {
      console.error('Failed to save game record:', error);
    }
  },

  // Restart game
  restartGame() {
    this.startGame();
  },

  // Render screen
  render() {
    const ctx = this.ctx;

    // Clear canvas
    ctx.clearRect(0, 0, this.data.canvasWidth, this.data.canvasHeight);

    // Draw background
    ctx.setFillStyle('#87CEEB');
    ctx.fillRect(0, 0, this.data.canvasWidth, this.data.canvasHeight);

    // Draw basket
    ctx.setFillStyle('#8B4513');
    ctx.fillRect(this.data.basketX, this.data.basketY, this.data.config.basketWidth, this.data.config.basketHeight);

    // Draw falling poetry
    this.data.fallingPoetry.forEach(poetry => {
      ctx.setFillStyle('#000000');
      ctx.setFontSize(20);
      ctx.setTextAlign('center');
      ctx.setTextBaseline('middle');
      ctx.fillText(poetry.text, poetry.x + this.data.poetryWidth / 2, poetry.y + this.data.poetryHeight / 2);
    });

    // Draw particle effects
    this.data.particles.forEach(particle => {
      ctx.setGlobalAlpha(particle.life / 100);
      ctx.setFillStyle(particle.color);
      ctx.fillRect(particle.x - 2, particle.y - 2, 4, 4);
    });
    ctx.setGlobalAlpha(1);

    // Draw game info
    ctx.setFillStyle('#000000');
    ctx.setFontSize(16);
    ctx.setTextAlign('left');
    ctx.fillText(`得分: ${this.data.score}`, 10, 25);
    ctx.fillText(`生命: ${this.data.lives}`, 10, 50);
    ctx.fillText(`等级: ${this.data.level}`, 10, 75);
    ctx.fillText(`连击: ${this.data.currentCombo}`, 10, 100);

    // Show target poem info
    if (this.data.currentPoem.title) {
      ctx.setTextAlign('center');
      ctx.fillText(this.data.currentPoem.title, this.data.canvasWidth / 2, 25);
      ctx.setFontSize(14);
      ctx.fillText(`${this.data.currentPoem.dynasty} · ${this.data.currentPoem.author}`, this.data.canvasWidth / 2, 45);
      ctx.setFontSize(16);
      ctx.fillText(`目标字: ${this.data.currentPoem.targetPart}`, this.data.canvasWidth / 2, 65);
    }

    ctx.draw();
  },

  // Touch start
  handleTouchStart(e) {
    if (this.data.gameState !== 'playing') {
      return;
    }

    const touch = e.touches[0];
    this.touchStartX = touch.clientX;
    this.touchStartTime = Date.now();
  },

  // Touch move
  handleTouchMove(e) {
    if (this.data.gameState !== 'playing') {
      return;
    }

    const touch = e.touches[0];
    const deltaX = touch.clientX - this.touchStartX;
    const newX = Math.max(0, Math.min(this.data.canvasWidth - this.data.config.basketWidth, this.data.basketX + deltaX));

    this.setData({
      basketX: newX
    });

    this.touchStartX = touch.clientX;
  },

  // Touch end
  handleTouchEnd(e) {
    // Can add quick swipe handling here
  },

  // Show hint message
  showToast(message, type = 'none') {
    wx.showToast({
      title: message,
      icon: type === 'success' ? 'success' : type === 'error' ? 'error' : 'none',
      duration: 1000
    });
  },

  // Back to home
  backToHome() {
    wx.navigateBack();
  },

  // Quit game
  quitGame() {
    this.stopGame();
    wx.navigateBack();
  },

  // Toggle sound
  toggleSound() {
    this.setData({
      soundEnabled: !this.data.soundEnabled
    });
  },

  // Show toast message
  showToastMessage(message) {
    this.setData({
      showToast: true,
      toastMessage: message
    });

    setTimeout(() => {
      this.setData({
        showToast: false,
        toastMessage: ''
      });
    }, 2000);
  }
});