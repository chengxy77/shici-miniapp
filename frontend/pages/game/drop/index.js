// 诗韵坠游戏页面 - 完全重写，参考网页版逻辑
const poemCache = require('../poem-cache');

Page({
  data: {
    // 游戏状态
    gameStarted: false,
    isPaused: false,
    gameOver: false,
    score: 0,
    level: 1,

    // 网格系统配置
    COLS: 12, // 列数（进一步增加）
    ROWS: 16, // 行数（进一步增加）
    COL_SIZE: 28, // 每格大小（稍微缩小以适应更多格子）

    // 方块数据
    blocks: [], // 所有方块
    GAME_SPEED: 800, // 游戏速度（毫秒），加快便于调试
    BLOCK_COLORS: ['#574b90', '#303952', '#c44569', '#e15f41', '#546de5'],

    // 输入系统
    inputValue: '',
    hintText: '准备开始...',
    showPreview: false,
    previewLines: ['', ''],

    // 诗词库
    gameData: [],

    // 加载状态
    isLoading: false,
    loadError: null
  },

  onLoad: function () {
    console.log('诗韵坠游戏页面加载');
    this.loadPoemsFromServer();
  },

  onReady: function() {
    console.log('诗韵坠游戏页面准备完成，初始化游戏');
    this.initCanvas();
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
        gameData: poems,
        isLoading: false
      });
      console.log('诗韵坠加载了', poems.length, '首诗词');
    }).catch(err => {
      console.error('获取诗词数据失败:', err);
      this.setData({
        loadError: '诗词数据加载失败',
        isLoading: false
      });
    });
  },

  // 初始化画布
  initCanvas: function() {
    // Canvas将填满整个游戏区域，不需要设置固定尺寸
    console.log('Canvas将使用CSS尺寸填满游戏区域');
    console.log('网格配置:', this.data.COLS, 'x', this.data.ROWS, '格子大小:', this.data.COL_SIZE);

    // 创建Canvas上下文
    const ctx = wx.createCanvasContext('gameCanvas');
    this.canvasContext = ctx;
    console.log('Canvas上下文创建完成');
  },

  // 开始游戏
  startGame: function() {
    if (this.data.gameData.length === 0) {
      wx.showToast({
        title: '诗词数据加载中，请稍候',
        icon: 'none'
      });
      return;
    }

    console.log('开始游戏，网格配置:', this.data.COLS, 'x', this.data.ROWS);

    this.setData({
      gameStarted: true,
      gameOver: false,
      isPaused: false,
      score: 0,
      level: 1,
      blocks: [],
      inputValue: '',
      hintText: '游戏开始！'
    });

    this.startGameLoop();

    // 生成第一个诗句 - 更快生成便于调试
    setTimeout(() => {
      console.log('生成第一个诗句');
      this.spawnPoem();
    }, 500);

    // 延迟生成第二个诗句
    setTimeout(() => {
      console.log('生成第二个诗句');
      this.spawnPoem();
    }, 2000);
  },

  // 游戏主循环
  startGameLoop: function() {
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
    }

    // 主要游戏逻辑循环
    this.gameLoop = setInterval(() => {
      if (!this.data.isPaused && !this.data.gameOver) {
        this.gameTick();
      }
    }, this.data.GAME_SPEED);

    // 额外的渲染循环以支持动画
    this.animationLoop = setInterval(() => {
      if (!this.data.isPaused && !this.data.gameOver) {
        // 检查是否有动画在进行
        const hasAnimatingBlocks = this.data.blocks.some(b => b.isEliminating);
        if (hasAnimatingBlocks) {
          this.renderGame();
        }
      }
    }, 16); // 约60 FPS
  },

  // 游戏Tick函数（参考网页版）
  gameTick: function() {
    if (this.data.gameOver) return;

    // 检查是否需要生成新诗句
    const fallingBlocks = this.data.blocks.filter(b => b.isFalling && b.row >= 0).length;
    if (fallingBlocks === 0 && Math.random() > 0.7) {
      this.spawnPoem();
    }

    // 按行排序，从下往上处理
    const sortedBlocks = [...this.data.blocks].sort((a, b) => b.row - a.row);
    const blocksToStop = [];

    console.log('当前所有方块位置:', this.data.blocks.map(b => `${b.char}(${b.col},${b.row})`));
    console.log('网格行数:', this.data.ROWS, '网格列数:', this.data.COLS);

    // 检查哪些方块需要停止下落
    sortedBlocks.forEach(block => {
      if (!block.isFalling) return;

      const nextRow = block.row + 1;
      const blockBelow = this.getBlockAt(block.col, nextRow);

      console.log(`检查方块 ${block.char} 在 (${block.col},${block.row}), 下一行: ${nextRow}, 是否到底部: ${nextRow >= this.data.ROWS}`);

      // 方块到达真正的底部或遇到其他已停止的方块时停止
      if (nextRow >= this.data.ROWS || (blockBelow && !blockBelow.isFalling)) {
        blocksToStop.push(block);
        console.log(`方块 ${block.char} 将停止在 (${block.col},${block.row})`);
      }
    });

    // 停止方块下落并添加旋转效果
    blocksToStop.forEach(block => {
      // 添加旋转和偏移效果（模拟网页版）
      const rotate = Math.random() * 30 - 15; // -15到15度
      const offsetX = Math.random() * 4 - 2; // -2到2像素
      const offsetY = Math.random() * 4 - 2; // -2到2像素

      block.isFalling = false;
      block.rotate = rotate;
      block.offsetX = offsetX;
      block.offsetY = offsetY;

      // 检查游戏是否结束 - 更多行数，第4行结束
      if (block.row <= 4) {
        console.log('游戏即将结束：方块到达第', block.row, '行');
        this.gameOver();
      }
    });

    // 更新还在下落的方块
    const updatedBlocks = this.data.blocks.map(block => {
      if (block.isFalling && !blocksToStop.includes(block)) {
        return { ...block, row: block.row + 1 };
      }
      return block;
    });

    this.setData({
      blocks: updatedBlocks
    });

    this.renderGame();
  },

  // 获取指定位置的方块
  getBlockAt: function(col, row) {
    return this.data.blocks.find(b => b.col === col && b.row === row && !b.isFalling);
  },

  // 输入处理
  onInputChange: function(e) {
    this.setData({
      inputValue: e.detail.value
    });
  },

  // 检查输入（消除方块）
  checkInput: function() {
    const input = this.data.inputValue.trim();
    if (!input) return;

    let eliminatedCount = 0;
    const activeBlocks = this.data.blocks.filter(b => b.isFalling);
    if (activeBlocks.length === 0) return;

    // 获取当前在空中方块的诗题
    const titlesInAir = [...new Set(activeBlocks.map(b => b.poemTitle))];

    titlesInAir.forEach(title => {
      const poem = this.data.gameData.find(p => p.title === title);
      if (!poem) return;

      const idx = poem.lines.indexOf(input);
      if (idx !== -1) {
        if (this.eliminateFallingLine(title, idx - 1)) eliminatedCount++;
        if (this.eliminateFallingLine(title, idx + 1)) eliminatedCount++;
      }
    });

    if (eliminatedCount > 0) {
      this.setData({
        inputValue: '',
        score: this.data.score + eliminatedCount * 10,
        showPreview: false
      });

      wx.showToast({
        title: `消除 ${eliminatedCount} 个方块！`,
        icon: 'success',
        duration: 1000
      });
    } else {
      wx.showToast({
        title: '没有匹配的诗句',
        icon: 'none',
        duration: 1000
      });
    }
  },

  // 消除指定行的方块（带动画效果）
  eliminateFallingLine: function(title, lineIndex) {
    const targets = this.data.blocks.filter(b =>
      b.poemTitle === title &&
      b.lineIndex === lineIndex &&
      b.isFalling === true
    );

    if (targets.length > 0) {
      // 为目标方块添加消除动画状态
      const blocksWithAnimation = this.data.blocks.map(block => {
        if (targets.includes(block)) {
          return {
            ...block,
            isEliminating: true,
            eliminateStartTime: Date.now()
          };
        }
        return block;
      });

      this.setData({
        blocks: blocksWithAnimation
      });

      // 400ms后移除方块（类似网页版）
      setTimeout(() => {
        const newBlocks = this.data.blocks.filter(b => !b.isEliminating);
        this.setData({
          blocks: newBlocks
        });
      }, 400);

      return true;
    }
    return false;
  },

  // 使用提示
  useHint: function() {
    const active = this.data.blocks.filter(b => b.isFalling);
    if (active.length === 0) return;

    active.sort((a, b) => b.row - a.row);
    const target = active[0];

    const poem = this.data.gameData.find(p => p.title === target.poemTitle);
    if (!poem) return;

    let hintText = "";
    if (target.lineIndex > 0) {
      hintText = poem.lines[target.lineIndex - 1];
    } else if (target.lineIndex < poem.lines.length - 1) {
      hintText = poem.lines[target.lineIndex + 1];
    }

    if (hintText) {
      this.setData({
        inputValue: hintText
      });
    }
  },

  // 生成诗句（参考网页版）
  spawnPoem: function() {
    if (this.data.gameOver || this.data.gameData.length === 0) return;

    const poem = this.data.gameData[Math.floor(Math.random() * this.data.gameData.length)];
    const lineIndex = Math.floor(Math.random() * poem.lines.length);
    const text = poem.lines[lineIndex];

    // 显示诗句预览
    this.showContextPreview(poem, lineIndex);

    // 设置提示信息
    const nextLine = lineIndex < poem.lines.length - 1 ? poem.lines[lineIndex + 1] : "（本首结束）";
    this.setData({
      hintText: "下一句: " + nextLine.substring(0, 5) + "..."
    });

    const maxStartCol = this.data.COLS - text.length;
    if (maxStartCol < 0 || text.length > this.data.COLS) {
      console.log('诗句太长，无法生成:', text, '长度:', text.length, '网格列数:', this.data.COLS);
      return;
    }

    // 查找不冲突的起始位置
    let startCol = Math.floor(Math.random() * (maxStartCol + 1));
    for (let t = 0; t < 5; t++) {
      let blocked = false;
      for (let i = 0; i < text.length; i++) {
        if (this.getBlockAt(startCol + i, 0)) blocked = true;
      }
      if (!blocked) break;
      startCol = Math.floor(Math.random() * (maxStartCol + 1));
    }

    const color = this.data.BLOCK_COLORS[Math.floor(Math.random() * this.data.BLOCK_COLORS.length)];

    // 为每个汉字创建方块
    for (let i = 0; i < text.length; i++) {
      this.createBlock(text[i], startCol + i, -1, color, poem, lineIndex);
    }

    console.log('生成诗句:', text, '起始列:', startCol);
  },

  // 显示诗句预览（完全按照网页版逻辑）
  showContextPreview: function(poem, index) {
    let line1 = poem.lines[index];
    let line2 = "";

    if (index % 2 === 0 && index + 1 < poem.lines.length) {
      line2 = poem.lines[index + 1];
    } else if (index % 2 !== 0 && index - 1 >= 0) {
      line2 = line1;
      line1 = poem.lines[index - 1];
    }

    this.setData({
      previewLines: [line1, line2],
      showPreview: true
    });

    // 2.5秒后降低透明度到0.1（类似网页版）
    setTimeout(() => {
      this.setData({
        showPreview: false
      });
    }, 2500);
  },

  // 创建单个方块
  createBlock: function(char, col, row, color, poem, lineIndex) {
    const block = {
      id: Date.now() + Math.random(),
      char: char,
      col: col,
      row: row,
      color: color,
      poemTitle: poem.title,
      lineIndex: lineIndex,
      isFalling: true
    };

    this.setData({
      blocks: [...this.data.blocks, block]
    });
  },

  
  // 渲染游戏（完全模拟网页版效果）
  renderGame: function() {
    if (!this.canvasContext) {
      console.log('Canvas上下文未初始化，跳过渲染');
      return;
    }

    const ctx = this.canvasContext;

    try {
      // 获取Canvas的实际显示尺寸
      const query = wx.createSelectorQuery();
      query.select('.game-canvas').boundingClientRect((rect) => {
        if (!rect) return;

        const canvasWidth = rect.width;
        const canvasHeight = rect.height;

        // 计算每个格子在实际Canvas中的大小
        const cellSize = Math.min(canvasWidth / this.data.COLS, canvasHeight / this.data.ROWS);

        console.log('Canvas尺寸:', canvasWidth, 'x', canvasHeight, '格子大小:', cellSize);
        console.log('网格配置:', this.data.COLS, 'x', this.data.ROWS);

        // 清空画布
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);

        // 绘制深色背景
        ctx.setFillStyle('#262626');
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        // 绘制网格线来调试
        ctx.setStrokeStyle('rgba(255,255,255,0.1)');
        ctx.setLineWidth(1);

        // 绘制水平网格线
        for (let row = 0; row <= this.data.ROWS; row++) {
          const y = row * cellSize;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvasWidth, y);
          ctx.stroke();
        }

        // 绘制垂直网格线
        for (let col = 0; col <= this.data.COLS; col++) {
          const x = col * cellSize;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvasHeight);
          ctx.stroke();
        }

        // 高亮底部区域
        ctx.setFillStyle('rgba(255,0,0,0.1)');
        ctx.fillRect(0, (this.data.ROWS - 1) * cellSize, canvasWidth, cellSize);

        // 绘制所有方块
        this.data.blocks.forEach(block => {
          console.log('绘制方块:', block.char, '位置:', block.col, block.row, '像素坐标:', block.col * cellSize, block.row * cellSize);
          this.drawBlock(ctx, block, cellSize, canvasWidth, canvasHeight);
        });

        ctx.draw();
      }).exec();

    } catch (error) {
      console.error('渲染游戏时出错:', error);
    }
  },

  // 绘制方块（完全模拟网页版效果）
  drawBlock: function(ctx, block, cellSize, canvasWidth, canvasHeight) {
    try {
      let x = block.col * cellSize + 1;
      let y = block.row * cellSize + 1;

      console.log(`绘制方块 ${block.char}: 网格(${block.col},${block.row}) -> 像素(${x},${y}) cellSize=${cellSize}`);

      // 只渲染在可见区域内的方块 - 移除这个限制，让所有方块都渲染
      if (block.col < 0 || block.col >= this.data.COLS) {
        console.log(`跳过方块 ${block.char}: 列超出范围`);
        return;
      }

      // 即使row < 0也渲染，这样可以看到方块从上方进入

      // 简化绘制 - 暂时移除变换和动画
      // 绘制方块背景 - 使用鲜艳颜色便于调试
      if (block.isFalling) {
        ctx.setFillStyle(block.color || '#ff6b6b'); // 红色，更容易看到
      } else {
        ctx.setFillStyle('#4ecdc4'); // 青色
      }

      console.log(`绘制方块背景: 位置(${x},${y}) 大小:${cellSize-2}x${cellSize-2}`);
      ctx.fillRect(x, y, cellSize - 2, cellSize - 2);

      // 绘制边框
      ctx.setStrokeStyle('rgba(255,255,255,0.8)');
      ctx.setLineWidth(2);
      ctx.strokeRect(x, y, cellSize - 2, cellSize - 2);

      // 绘制汉字
      ctx.setFillStyle('#ffffff');
      ctx.setFontSize(Math.floor(cellSize * 0.6));
      ctx.setTextAlign('center');
      ctx.setTextBaseline('middle');

      const textX = x + (cellSize - 2) / 2;
      const textY = y + (cellSize - 2) / 2;

      ctx.fillText(block.char || '', textX, textY);
      console.log(`绘制汉字 ${block.char} 在 (${textX},${textY})`);

    } catch (error) {
      console.error('绘制方块时出错:', error, block);
    }
  },

  // 游戏结束
  gameOver: function() {
    console.log('游戏结束');

    this.setData({
      gameOver: true,
      isPaused: false
    });

    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }

    if (this.animationLoop) {
      clearInterval(this.animationLoop);
      this.animationLoop = null;
    }

    setTimeout(() => {
      wx.showModal({
        title: '游戏结束',
        content: `诗词堆积如山，游戏结束。\n最终得分：${this.data.score}`,
        showCancel: false,
        confirmText: '重新开始',
        success: () => {
          this.restartGame();
        }
      });
    }, 200); // 短暂延迟让动画完成
  },

  // 暂停游戏
  togglePause: function() {
    this.setData({
      isPaused: !this.data.isPaused
    });
  },

  // 恢复游戏
  resumeGame: function() {
    this.setData({
      isPaused: false
    });
  },

  // 重新开始
  restartGame: function() {
    // 清理所有定时器
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
    if (this.animationLoop) {
      clearInterval(this.animationLoop);
      this.animationLoop = null;
    }

    // 重置游戏状态
    this.setData({
      gameStarted: false,
      gameOver: false,
      isPaused: false,
      score: 0,
      level: 1,
      blocks: [],
      inputValue: '',
      hintText: '准备开始...',
      showPreview: false,
      previewLines: ['', '']
    });

    // 重新开始游戏
    this.startGame();
  },

  // 返回菜单
  backToMenu: function() {
    // 清理所有定时器
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
    if (this.animationLoop) {
      clearInterval(this.animationLoop);
      this.animationLoop = null;
    }

    this.setData({
      gameStarted: false,
      gameOver: false
    });
  },

  onUnload: function() {
    // 清理所有定时器
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
      this.gameLoop = null;
    }
    if (this.animationLoop) {
      clearInterval(this.animationLoop);
      this.animationLoop = null;
    }
  }
});