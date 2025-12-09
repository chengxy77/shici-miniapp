// 诗词接龙游戏页面
const poemCache = require('../poem-cache');

Page({
  data: {
    // 游戏配置
    CELL_SIZE: 60, // 网格大小（rpx）- 减小以显示更多格子
    CENTER_X: 50,  // 中心点X坐标 - 增加到适合更大的网格
    CENTER_Y: 50,  // 中心点Y坐标 - 增加到适合更大的网格

    // 游戏状态
    gridCells: [],  // 网格中的字
    placedCells: {}, // 已放置的格子 {x,y: char}
    placedLines: [], // 已放置的诗句
    inputText: '',   // 输入框内容
    gameMessage: '提示：输入包含白板上已有汉字的诗句进行接龙。',

    // 网格容器配置
    gridWidth: 8000,  // 网格宽度 - 增加一倍
    gridHeight: 8000, // 网格高度 - 增加一倍
    scrollIntoView: '', // 滚动到指定元素
    scrollLeft: 0,    // 当前横向滚动位置
    scrollTop: 0,     // 当前纵向滚动位置

    // 诗词数据库（从后台获取）
    poemsDB: [],

    // 加载状态
    isLoading: false,
    loadError: null
  },

  onLoad: function () {
    console.log('诗词接龙页面加载');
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
        poemsDB: poems,
        isLoading: false
      });
      this.initGame();
    }).catch(err => {
      console.error('获取诗词数据失败:', err);
      this.setData({
        loadError: '诗词数据加载失败',
        isLoading: false
      });
    });
  },

  // 初始化游戏
  initGame: function() {
    // 检查是否有诗词数据
    if (this.data.poemsDB.length === 0) {
      this.showMessage('诗词数据加载中，请稍候...');
      return;
    }

    // 首先设置滚动位置到中心
    this.centerView(5);

    // 从诗词数据库中随机选择一句诗
    const randomPoem = this.data.poemsDB[Math.floor(Math.random() * this.data.poemsDB.length)];
    const randomLine = randomPoem.lines[Math.floor(Math.random() * randomPoem.lines.length)];

    // 放置随机的诗句
    this.placeLine(randomLine, this.data.CENTER_X, this.data.CENTER_Y, 'horizontal');

    // 确保滚动到中心位置（等待DOM更新后）
    setTimeout(() => {
      this.centerView(randomLine.length);
    }, 500);
  },

  // 放置一行诗句
  placeLine: function(text, startX, startY, direction) {
    const placedLines = [...this.data.placedLines, text];
    const gridCells = [...this.data.gridCells];
    const placedCells = { ...this.data.placedCells };

    // 清除旧的高亮
    gridCells.forEach(cell => {
      cell.isNew = false;
    });

    const newCells = [];

    for (let i = 0; i < text.length; i++) {
      let x = direction === 'horizontal' ? startX + i : startX;
      let y = direction === 'horizontal' ? startY : startY + i;

      // 如果该位置没有字，放置新字
      if (!placedCells[`${x},${y}`]) {
        const cell = {
          id: `${x}-${y}-${Date.now()}-${i}`,
          x: x,
          y: y,
          char: text[i],
          color: Math.random() > 0.5 ? 'cell-green' : 'cell-purple',
          isNew: true
        };

        gridCells.push(cell);
        placedCells[`${x},${y}`] = text[i];
        newCells.push(cell);
      }
    }

    this.setData({
      gridCells: gridCells,
      placedCells: placedCells,
      placedLines: placedLines,
      gameMessage: `成功接龙: ${text} (共${placedLines.length}首)`
    });

    return newCells;
  },

  // 提交诗句
  submitPoem: function() {
    const text = this.data.inputText.trim();

    if (!text) {
      this.showMessage('请输入诗句');
      return;
    }

    // 简单验证：检查是否是5言或7言
    if (text.length !== 5 && text.length !== 7) {
      this.showMessage('请输入五言或七言诗句');
      return;
    }

    // 在数据库中查找诗句
    const poem = this.findPoemByLine(text);
    if (!poem) {
      this.showMessage('未在数据库中找到该诗句');
      return;
    }

    // 检查是否已使用过
    if (this.data.placedLines.includes(text)) {
      this.showMessage('该诗句已使用过');
      return;
    }

    // 尝试找到匹配位置
    const matchResult = this.findMatchPosition(text);

    if (matchResult.found) {
      this.placeLine(text, matchResult.x, matchResult.y, matchResult.direction);
      this.setData({
        inputText: ''
      });

      // 放置后滚动到新位置
      setTimeout(() => {
        this.centerView(text.length);
      }, 200);
    } else {
      this.showMessage('无法放置：位置被占用或无公共字');
    }
  },

  // 查找匹配位置
  findMatchPosition: function(text) {
    const placedCells = this.data.placedCells;

    // 碰撞检测逻辑
    for (let i = 0; i < text.length; i++) {
      const char = text[i];

      for (let key in placedCells) {
        if (placedCells[key] === char) {
          const [gx, gy] = key.split(',').map(Number);

          // 尝试纵向放置
          if (!this.checkCollision(text, gx, gy - i, 'vertical')) {
            return {
              found: true,
              x: gx,
              y: gy - i,
              direction: 'vertical'
            };
          }

          // 尝试横向放置
          else if (!this.checkCollision(text, gx - i, gy, 'horizontal')) {
            return {
              found: true,
              x: gx - i,
              y: gy,
              direction: 'horizontal'
            };
          }
        }
      }
    }

    return { found: false };
  },

  // 检查碰撞
  checkCollision: function(text, startX, startY, direction) {
    const placedCells = this.data.placedCells;

    for (let i = 0; i < text.length; i++) {
      let x = direction === 'horizontal' ? startX + i : startX;
      let y = direction === 'horizontal' ? startY : startY + i;

      const existingChar = placedCells[`${x},${y}`];
      if (existingChar && existingChar !== text[i]) {
        return true; // 有冲突
      }
    }

    return false; // 无冲突
  },

  // 自动匹配提示
  autoMatch: function() {
    const boardChars = Object.values(this.data.placedCells);

    if (boardChars.length === 0) {
      const randomPoem = this.data.poemsDB[Math.floor(Math.random() * this.data.poemsDB.length)];
      const randomLine = randomPoem.lines[Math.floor(Math.random() * randomPoem.lines.length)];
      this.setData({
        inputText: randomLine
      });
      this.showMessage('已随机选择一句诗');
      return;
    }

    let suggestion = '';
    const shuffledChars = boardChars.sort(() => 0.5 - Math.random());

    // 查找匹配的诗句
    for (let char of shuffledChars) {
      for (let poem of this.data.poemsDB) {
        for (let line of poem.lines) {
          if (line.includes(char) && !this.data.placedLines.includes(line)) {
            suggestion = line;
            break;
          }
        }
        if (suggestion) break;
      }
      if (suggestion) break;
    }

    if (suggestion) {
      this.setData({
        inputText: suggestion
      });
      this.showMessage('已找到匹配诗句');
    } else {
      this.showMessage('暂无合适诗句');
    }
  },

  // 居中视图
  centerView: function(textLength = 5) {
    // 计算滚动到中心位置的位置 - 使用rpx单位转换为px (750rpx = screenWidth)
    const windowInfo = wx.getWindowInfo();
    const screenWidth = windowInfo.windowWidth;
    const screenHeight = windowInfo.windowHeight;

    // 转换比例：1rpx = screenWidth/750 px
    const rpxToPx = screenWidth / 750;

    const centerX = this.data.CENTER_X * this.data.CELL_SIZE * rpxToPx;
    const centerY = this.data.CENTER_Y * this.data.CELL_SIZE * rpxToPx;

    // 计算滚动位置（居中显示）
    const scrollLeft = Math.max(0, centerX - screenWidth / 2);
    const scrollTop = Math.max(0, centerY - screenHeight / 2 + 100); // 向下偏移一点，避免被header遮挡

    // 设置滚动位置
    this.setData({
      scrollLeft: scrollLeft,
      scrollTop: scrollTop
    });

    console.log('滚动到中心位置，scrollLeft:', scrollLeft, 'scrollTop:', scrollTop, 'centerX:', centerX, 'centerY:', centerY, 'rpxToPx:', rpxToPx);
  },

  // 滚动事件处理
  onScroll: function(e) {
    this.setData({
      scrollLeft: e.detail.scrollLeft,
      scrollTop: e.detail.scrollTop
    });
  },

  // 输入框内容变化
  onInputChange: function(e) {
    this.setData({
      inputText: e.detail.value
    });
  },

  // 在数据库中查找诗句
  findPoemByLine: function(text) {
    for (let poem of this.data.poemsDB) {
      if (poem.lines.includes(text)) {
        return poem;
      }
    }
    return null;
  },

  // 显示消息
  showMessage: function(message) {
    this.setData({
      gameMessage: message
    });

    // 3秒后恢复默认消息
    setTimeout(() => {
      this.setData({
        gameMessage: '提示：输入包含白板上已有汉字的诗句进行接龙。'
      });
    }, 3000);
  }
});