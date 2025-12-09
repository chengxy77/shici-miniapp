// 诗词接龙游戏 - 完整版本
const app = getApp();

Page({
  data: {
    // 游戏状态
    gameStarted: false,
    gamePaused: false,
    gameEnded: false,
    gameWon: false,

    // 难度设置
    selectedDifficulty: 'easy',
    difficultyText: '初级',

    // 游戏数据
    score: 0,
    chainCount: 0,      // 已接龙诗句数
    consecutiveErrors: 0, // 连续错误次数
    timeLeft: 300,       // 剩余时间（秒）
    gameTime: 0,         // 游戏用时
    starCount: 0,

    // 网格系统
    gridRows: 9,         // 网格行数
    gridCols: 12,        // 网格列数
    gridCells: [],       // 网格单元格
    placedPoems: [],     // 已放置的诗句
    targetCharacter: '', // 目标字
    interferenceBlocks: [], // 干扰字块

    // 输入相关
    inputPoem: '',       // 当前输入的诗句
    inputHints: [],      // 输入提示
    inputStatus: null,   // 输入状态
    showHintModal: false,
    hintContent: '',
    hintCount: 3,

    // 诗句库
    poemDatabase: [],

    // 难度配置
    difficultyConfig: {
      easy: {
        gridRows: 9,
        gridCols: 12,
        timeLimit: 300,     // 5分钟
        targetChainCount: 5,
        text: '初级',
        baseScore: 10,
        poemLength: [5, 7], // 5-7字
        interferenceCount: 0,
        dynasty: ['唐'],
        description: '9×12网格 | 5-7字诗句 | 唐诗三百首基础篇目'
      },
      medium: {
        gridRows: 12,
        gridCols: 16,
        timeLimit: 300,     // 5分钟
        targetChainCount: 8,
        text: '中级',
        baseScore: 15,
        poemLength: [5, 9], // 5-9字
        interferenceCount: 0,
        dynasty: ['唐', '宋'],
        description: '12×16网格 | 5-9字诗句 | 唐诗+宋词名句'
      },
      hard: {
        gridRows: 15,
        gridCols: 20,
        timeLimit: 300,     // 5分钟
        targetChainCount: 12,
        text: '高级',
        baseScore: 20,
        poemLength: [5, 12], // 5-12字
        interferenceCount: 8,
        dynasty: ['唐', '宋', '元', '诗经', '魏', '汉'],
        description: '15×20网格 | 5-12字诗句 | 元曲/乐府诗 + 干扰字块'
      }
    },

    // 计时器
    timer: null
  },

  onLoad() {
    this.initPoemDatabase();
  },

  onUnload() {
    this.clearTimer();
  },

  onHide() {
    if (this.data.gameStarted && !this.data.gamePaused) {
      this.pauseGame();
    }
  },

  onShow() {
    if (this.data.gamePaused) {
      this.resumeGame();
    }
  },

  // 初始化诗句数据库
  initPoemDatabase() {
    this.setData({
      poemDatabase: [
        // 唐诗三百首基础篇目 (5-7字)
        { text: '床前明月光', dynasty: '唐', author: '李白', source: '静夜思' },
        { text: '疑是地上霜', dynasty: '唐', author: '李白', source: '静夜思' },
        { text: '举头望明月', dynasty: '唐', author: '李白', source: '静夜思' },
        { text: '低头思故乡', dynasty: '唐', author: '李白', source: '静夜思' },
        { text: '春眠不觉晓', dynasty: '唐', author: '孟浩然', source: '春晓' },
        { text: '处处闻啼鸟', dynasty: '唐', author: '孟浩然', source: '春晓' },
        { text: '夜来风雨声', dynasty: '唐', author: '孟浩然', source: '春晓' },
        { text: '花落知多少', dynasty: '唐', author: '孟浩然', source: '春晓' },
        { text: '白日依山尽', dynasty: '唐', author: '王之涣', source: '登鹳雀楼' },
        { text: '黄河入海流', dynasty: '唐', author: '王之涣', source: '登鹳雀楼' },
        { text: '欲穷千里目', dynasty: '唐', author: '王之涣', source: '登鹳雀楼' },
        { text: '更上一层楼', dynasty: '唐', author: '王之涣', source: '登鹳雀楼' },
        { text: '野火烧不尽', dynasty: '唐', author: '白居易', source: '赋得古原草送别' },
        { text: '春风吹又生', dynasty: '唐', author: '白居易', source: '赋得古原草送别' },
        { text: '远芳侵古道', dynasty: '唐', author: '白居易', source: '赋得古原草送别' },
        { text: '晴翠接荒城', dynasty: '唐', author: '白居易', source: '赋得古原草送别' },
        { text: '千山鸟飞绝', dynasty: '唐', author: '柳宗元', source: '江雪' },
        { text: '万径人踪灭', dynasty: '唐', author: '柳宗元', source: '江雪' },
        { text: '孤舟蓑笠翁', dynasty: '唐', author: '柳宗元', source: '江雪' },
        { text: '独钓寒江雪', dynasty: '唐', author: '柳宗元', source: '江雪' },
        { text: '慈母手中线', dynasty: '唐', author: '孟郊', source: '游子吟' },
        { text: '游子身上衣', dynasty: '唐', author: '孟郊', source: '游子吟' },
        { text: '临行密密缝', dynasty: '唐', author: '孟郊', source: '游子吟' },
        { text: '意恐迟迟归', dynasty: '唐', author: '孟郊', source: '游子吟' },
        { text: '谁言寸草心', dynasty: '唐', author: '孟郊', source: '游子吟' },
        { text: '报得三春晖', dynasty: '唐', author: '孟郊', source: '游子吟' },

        // 宋词名句 (5-9字)
        { text: '明月几时有', dynasty: '宋', author: '苏轼', source: '水调歌头' },
        { text: '把酒问青天', dynasty: '宋', author: '苏轼', source: '水调歌头' },
        { text: '不知天上宫阙', dynasty: '宋', author: '苏轼', source: '水调歌头' },
        { text: '今夕是何年', dynasty: '宋', author: '苏轼', source: '水调歌头' },
        { text: '大江东去浪淘尽', dynasty: '宋', author: '苏轼', source: '念奴娇·赤壁怀古' },
        { text: '千古风流人物', dynasty: '宋', author: '苏轼', source: '念奴娇·赤壁怀古' },
        { text: '寻寻觅觅冷冷清清', dynasty: '宋', author: '李清照', source: '声声慢' },
        { text: '凄凄惨惨戚戚', dynasty: '宋', author: '李清照', source: '声声慢' },
        { text: '乍暖还寒时候', dynasty: '宋', author: '李清照', source: '声声慢' },
        { text: '杨柳岸晓风残月', dynasty: '宋', author: '柳永', source: '雨霖铃' },
        { text: '执手相看泪眼', dynasty: '宋', author: '柳永', source: '雨霖铃' },
        { text: '竟无语凝噎', dynasty: '宋', author: '柳永', source: '雨霖铃' },
        { text: '多情自古伤离别', dynasty: '宋', author: '柳永', source: '雨霖铃' },
        { text: '更能消几番风雨', dynasty: '宋', author: '辛弃疾', source: '摸鱼儿·更能消几番风雨' },

        // 元曲/乐府诗 (5-12字)
        { text: '枯藤老树昏鸦', dynasty: '元', author: '马致远', source: '天净沙·秋思' },
        { text: '小桥流水人家', dynasty: '元', author: '马致远', source: '天净沙·秋思' },
        { text: '古道西风瘦马', dynasty: '元', author: '马致远', source: '天净沙·秋思' },
        { text: '夕阳西下断肠', dynasty: '元', author: '马致远', source: '天净沙·秋思' },
        { text: '人在天涯', dynasty: '元', author: '马致远', source: '天净沙·秋思' },
        { text: '关关雎鸠在河之洲', dynasty: '诗经', author: '佚名', source: '关雎' },
        { text: '窈窕淑女君子好逑', dynasty: '诗经', author: '佚名', source: '关雎' },
        { text: '青青子衿悠悠我心', dynasty: '诗经', author: '佚名', source: '子衿' },
        { text: '但为君故沉吟至今', dynasty: '魏', author: '曹操', source: '短歌行' },
        { text: '对酒当歌人生几何', dynasty: '魏', author: '曹操', source: '短歌行' },
        { text: '譬如朝露去日苦多', dynasty: '魏', author: '曹操', source: '短歌行' },
        { text: '慨当以慷忧思难忘', dynasty: '魏', author: '曹操', source: '短歌行' },
        { text: '何以解忧唯有杜康', dynasty: '魏', author: '曹操', source: '短歌行' },
        { text: '青青河畔草郁郁园中柳', dynasty: '汉', author: '佚名', source: '古诗十九首' },
        { text: '盈盈楼上女皎皎当窗牖', dynasty: '汉', author: '佚名', source: '古诗十九首' }
      ]
    });
  },

  // 选择难度
  selectDifficulty(e) {
    const level = e.currentTarget.dataset.level;
    const config = this.data.difficultyConfig[level];

    this.setData({
      selectedDifficulty: level,
      difficultyText: config.text,
      gridRows: config.gridRows,
      gridCols: config.gridCols
    });
  },

  // 开始游戏
  startGame() {
    const config = this.data.difficultyConfig[this.data.selectedDifficulty];

    // 随机选择目标字
    const targetChars = ['月', '花', '春', '风', '山', '水', '夜', '天', '地', '人', '光', '心', '情', '思', '归'];
    const targetChar = targetChars[Math.floor(Math.random() * targetChars.length)];

    // 初始化网格
    const gridCells = this.initializeGrid(config.gridRows, config.gridCols);

    // 生成干扰字块（高级难度）
    const interferenceBlocks = this.generateInterferenceBlocks(config);

    // 获取包含目标字的诗句提示
    const hints = this.getPoemsWithChar(targetChar, config);

    this.setData({
      gameStarted: true,
      gameEnded: false,
      gameWon: false,
      score: 0,
      chainCount: 0,
      consecutiveErrors: 0,
      timeLeft: config.timeLimit,
      gameTime: 0,
      starCount: 0,
      hintCount: 3,
      gridCells: gridCells,
      placedPoems: [],
      targetCharacter: targetChar,
      inputPoem: '',
      inputHints: hints.slice(0, 5),
      inputStatus: {
        type: 'info',
        message: `请输入包含"${targetChar}"字的诗句`
      },
      interferenceBlocks: interferenceBlocks
    });

    // 开始计时
    this.startTimer();
  },

  // 初始化网格
  initializeGrid(rows, cols) {
    const grid = [];
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        grid.push({
          row: i,
          col: j,
          status: 'empty',
          poemId: null,
          character: null,
          isFirstPoem: false
        });
      }
    }
    return grid;
  },

  // 生成干扰字块
  generateInterferenceBlocks(config) {
    const blocks = [];
    if (config.interferenceCount === 0) return blocks;

    const interferenceChars = ['的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '个', '这', '那', '他', '她', '它', '你', '们'];

    for (let i = 0; i < config.interferenceCount; i++) {
      const randomChar = interferenceChars[Math.floor(Math.random() * interferenceChars.length)];
      let row, col;

      // 确保干扰字块不会出现在中心区域
      do {
        row = Math.floor(Math.random() * config.gridRows);
        col = Math.floor(Math.random() * config.gridCols);
      } while (
        (row >= Math.floor(config.gridRows/2) - 1 && row <= Math.floor(config.gridRows/2) + 1) &&
        (col >= Math.floor(config.gridCols/2) - 3 && col <= Math.floor(config.gridCols/2) + 3)
      );

      blocks.push({
        id: `interference_${i}`,
        character: randomChar,
        row: row,
        col: col
      });
    }

    return blocks;
  },

  // 获取包含指定字的诗句
  getPoemsWithChar(targetChar, config) {
    return this.data.poemDatabase.filter(poem => {
      // 检查朝代限制
      if (!config.dynasty.includes(poem.dynasty)) {
        return false;
      }

      // 检查长度限制
      const poemLength = poem.text.length;
      if (poemLength < config.poemLength[0] || poemLength > config.poemLength[1]) {
        return false;
      }

      // 检查是否包含目标字
      return poem.text.includes(targetChar);
    }).map(poem => ({
      text: poem.text,
      selected: false,
      source: `${poem.source} - ${poem.author}`
    }));
  },

  // 诗句输入
  onPoemInput(e) {
    const value = e.detail.value;
    this.setData({
      inputPoem: value
    });

    // 实时验证输入
    if (value.length > 0) {
      this.validateInput(value);
    }
  },

  // 验证输入
  validateInput(poemText) {
    const trimmedText = poemText.trim();
    const config = this.data.difficultyConfig[this.data.selectedDifficulty];

    console.log('验证输入:', {
      poemText: trimmedText,
      targetCharacter: this.data.targetCharacter,
      isFirstPoem: this.data.placedPoems.length === 0,
      length: trimmedText.length
    });

    // 检查长度
    if (trimmedText.length < config.poemLength[0] || trimmedText.length > config.poemLength[1]) {
      this.setInputStatus('warning', `诗句长度需要在${config.poemLength[0]}-${config.poemLength[1]}字之间`);
      return false;
    }

    // 第一句必须包含目标字
    if (this.data.placedPoems.length === 0) {
      const containsTargetChar = trimmedText.includes(this.data.targetCharacter);
      console.log('第一句包含目标字检查:', {
        targetChar: this.data.targetCharacter,
        poemText: trimmedText,
        containsTargetChar: containsTargetChar
      });

      if (!containsTargetChar) {
        this.setInputStatus('error', `第一句必须包含"${this.data.targetCharacter}"字`);
        return false;
      }
    }

    // 检查是否重复
    const isDuplicate = this.data.placedPoems.some(poem => poem.text === trimmedText);
    if (isDuplicate) {
      this.setInputStatus('warning', '这句诗已经使用过了');
      return false;
    }

    // 检查是否是有效诗句
    const isValid = this.isValidPoem(trimmedText);
    console.log('有效诗句检查:', isValid);

    if (!isValid) {
      this.setInputStatus('error', '这不是有效的诗句，请输入经典诗句');
      return false;
    }

    this.setInputStatus('success', '格式正确，可以提交');
    return true;
  },

  // 设置输入状态
  setInputStatus(type, message) {
    this.setData({
      inputStatus: {
        type: type,
        message: message
      }
    });
  },

  // 提交诗句
  submitPoem() {
    const poemText = this.data.inputPoem.trim();

    console.log('提交诗句:', poemText);

    if (!poemText) {
      this.setInputStatus('warning', '请输入诗句');
      return;
    }

    // 验证输入
    const isValid = this.validateInput(poemText);
    console.log('验证结果:', isValid);
    if (!isValid) {
      return;
    }

    // 如果不是第一句，检查接龙规则
    if (this.data.placedPoems.length > 0) {
      if (!this.checkConnectionRule(poemText)) {
        this.handleConsecutiveError();
        return;
      }
    }

    // 尝试放置诗句
    const placement = this.findPlacement(poemText);
    console.log('放置位置:', placement);
    if (!placement) {
      this.setInputStatus('error', '没有足够的空间放置这句诗');
      this.handleConsecutiveError();
      return;
    }

    // 放置诗句
    this.placePoem(poemText, placement);
    this.resetConsecutiveErrors();
  },

  // 检查是否是有效诗句
  isValidPoem(poemText) {
    const config = this.data.difficultyConfig[this.data.selectedDifficulty];

    console.log('检查有效诗句:', {
      poemText: poemText,
      poemLength: poemText.length,
      targetDynasties: config.dynasty,
      poemLengthRange: config.poemLength
    });

    // 简化验证：只检查长度，不检查诗句库
    const isLengthValid = poemText.length >= config.poemLength[0] && poemText.length <= config.poemLength[1];

    console.log('长度验证结果:', isLengthValid);
    return isLengthValid;
  },

  // 检查接龙规则
  checkConnectionRule(poemText) {
    const lastPoem = this.data.placedPoems[this.data.placedPoems.length - 1];

    // 检查是否与上一句有重叠字
    const poemChars = poemText.split('');
    const lastPoemChars = lastPoem.text.split('');
    const hasOverlap = poemChars.some(char => lastPoemChars.includes(char));

    if (!hasOverlap) {
      this.setInputStatus('error', `新诗句必须与上一句"${lastPoem.text}"至少有一个字重叠`);
      return false;
    }

    return true;
  },

  // 处理连续错误
  handleConsecutiveError() {
    const newErrorCount = this.data.consecutiveErrors + 1;

    if (newErrorCount >= 3) {
      this.endGame(false);
      this.showToast('连续错误3次，游戏结束！', 'error');
    } else {
      this.setData({
        consecutiveErrors: newErrorCount
      });
      this.setInputStatus('error', `接龙失败！连续错误${newErrorCount}次，还剩${3 - newErrorCount}次机会`);
    }
  },

  // 重置连续错误计数
  resetConsecutiveErrors() {
    this.setData({
      consecutiveErrors: 0
    });
  },

  // 查找诗句放置位置
  findPlacement(poemText) {
    const chars = poemText.split('');
    const gridRows = this.data.gridRows;
    const gridCols = this.data.gridCols;
    const gridCells = this.data.gridCells;

    // 第一句：横向显示在网格中央
    if (this.data.placedPoems.length === 0) {
      const centerRow = Math.floor(gridRows / 2);
      const centerCol = Math.floor((gridCols - chars.length) / 2);

      // 检查是否可以水平放置
      if (centerCol >= 0 && centerCol + chars.length <= gridCols) {
        const canPlace = chars.every((char, index) => {
          const cellIndex = centerRow * gridCols + (centerCol + index);
          return gridCells[cellIndex].status === 'empty';
        });

        if (canPlace) {
          return {
            row: centerRow,
            col: centerCol,
            direction: 'horizontal',
            characters: chars,
            overlapChar: null,
            overlapPoemId: null,
            isFirstPoem: true
          };
        }
      }
      return null;
    }

    // 后续诗句：与上一句垂直的直角关系
    const lastPoem = this.data.placedPoems[this.data.placedPoems.length - 1];
    return this.findRightAnglePlacement(poemText, lastPoem);
  },

  // 查找直角放置位置
  findRightAnglePlacement(poemText, lastPoem) {
    const chars = poemText.split('');
    const gridRows = this.data.gridRows;
    const gridCols = this.data.gridCols;
    const gridCells = this.data.gridCells;
    const lastPoemChars = lastPoem.text.split('');

    // 遍历所有可能的字符重叠
    for (let i = 0; i < chars.length; i++) {
      for (let j = 0; j < lastPoemChars.length; j++) {
        if (chars[i] === lastPoemChars[j]) {
          // 找到重叠字符
          const placements = this.createRightAnglePlacements(
            chars, i, lastPoem, j, lastPoemChars[j]
          );

          // 检查每个可能的放置位置
          for (const placement of placements) {
            if (this.canPlaceAt(placement, gridCells, gridRows, gridCols)) {
              return placement;
            }
          }
        }
      }
    }

    return null;
  },

  // 创建直角放置选项
  createRightAnglePlacements(chars, charIndex, lastPoem, lastCharIndex, overlapChar) {
    const placements = [];
    const lastDirection = lastPoem.placement.direction;
    const lastRow = lastPoem.placement.row;
    const lastCol = lastPoem.placement.col;

    if (lastDirection === 'horizontal') {
      // 上一句是水平的，新诗句应该是垂直的
      const overlapCol = lastCol + lastCharIndex;

      // 向上放置
      const upwardRow = lastRow - (chars.length - charIndex - 1);
      placements.push({
        row: upwardRow,
        col: overlapCol,
        direction: 'vertical',
        characters: chars,
        overlapChar: overlapChar,
        overlapPoemId: lastPoem.id,
        overlapPosition: 'up'
      });

      // 向下放置
      const downwardRow = lastRow - charIndex;
      placements.push({
        row: downwardRow,
        col: overlapCol,
        direction: 'vertical',
        characters: chars,
        overlapChar: overlapChar,
        overlapPoemId: lastPoem.id,
        overlapPosition: 'down'
      });
    } else {
      // 上一句是垂直的，新诗句应该是水平的
      const overlapRow = lastRow + lastCharIndex;

      // 向左放置
      const leftCol = lastCol - (chars.length - charIndex - 1);
      placements.push({
        row: overlapRow,
        col: leftCol,
        direction: 'horizontal',
        characters: chars,
        overlapChar: overlapChar,
        overlapPoemId: lastPoem.id,
        overlapPosition: 'left'
      });

      // 向右放置
      const rightCol = lastCol - charIndex;
      placements.push({
        row: overlapRow,
        col: rightCol,
        direction: 'horizontal',
        characters: chars,
        overlapChar: overlapChar,
        overlapPoemId: lastPoem.id,
        overlapPosition: 'right'
      });
    }

    return placements;
  },

  // 检查是否可以在指定位置放置
  canPlaceAt(placement, gridCells, gridRows, gridCols) {
    // 检查边界
    if (placement.row < 0 || placement.col < 0) {
      return false;
    }

    if (placement.direction === 'horizontal') {
      if (placement.col + placement.characters.length > gridCols) {
        return false;
      }

      return placement.characters.every((char, index) => {
        const cellIndex = placement.row * gridCols + (placement.col + index);
        // 重叠字符位置可以放置，其他位置必须为空
        if (char === placement.overlapChar) {
          return true;
        }
        return gridCells[cellIndex].status === 'empty';
      });
    } else {
      if (placement.row + placement.characters.length > gridRows) {
        return false;
      }

      return placement.characters.every((char, index) => {
        const cellIndex = (placement.row + index) * gridCols + placement.col;
        // 重叠字符位置可以放置，其他位置必须为空
        if (char === placement.overlapChar) {
          return true;
        }
        return gridCells[cellIndex].status === 'empty';
      });
    }
  },

  // 放置诗句
  placePoem(poemText, placement) {
    const config = this.data.difficultyConfig[this.data.selectedDifficulty];
    const gridCells = [...this.data.gridCells];
    const placedPoems = [...this.data.placedPoems];

    console.log('放置诗句:', poemText, '位置:', placement);
    console.log('网格信息:', {
      gridRows: this.data.gridRows,
      gridCols: this.data.gridCols,
      totalCells: gridCells.length
    });

    // 更新网格
    placement.characters.forEach((char, index) => {
      let cellIndex;
      if (placement.direction === 'horizontal') {
        cellIndex = placement.row * this.data.gridCols + (placement.col + index);
      } else {
        cellIndex = (placement.row + index) * this.data.gridCols + placement.col;
      }

      console.log('更新格子', index, ':', {
        char: char,
        cellIndex: cellIndex,
        row: placement.direction === 'horizontal' ? placement.row : placement.row + index,
        col: placement.direction === 'horizontal' ? placement.col + index : placement.col,
        beforeUpdate: gridCells[cellIndex]
      });

      // 标记重叠字符
      const isOverlapChar = placement.overlapChar && char === placement.overlapChar;

      gridCells[cellIndex] = {
        ...gridCells[cellIndex],
        status: 'filled',
        character: char,
        poemId: placedPoems.length,
        isOverlap: isOverlapChar,
        isFirstPoem: placement.isFirstPoem || false
      };

      console.log('更新后格子', cellIndex, ':', gridCells[cellIndex]);
    });

    // 计算分数
    const baseScore = config.baseScore;
    const difficultyBonus = this.data.selectedDifficulty === 'medium' ? 5 : this.data.selectedDifficulty === 'hard' ? 10 : 0;
    const comboBonus = this.data.chainCount * 2;
    const totalScore = baseScore + difficultyBonus + comboBonus;

    // 添加到已放置诗句列表
    const newPoem = {
      id: placedPoems.length,
      text: poemText,
      placement: placement,
      overlapChar: placement.overlapChar,
      overlapPoemId: placement.overlapPoemId,
      score: totalScore
    };
    placedPoems.push(newPoem);

    // 更新游戏数据
    const newScore = this.data.score + totalScore;
    const newChainCount = this.data.chainCount + 1;

    console.log('准备setData:', {
      filledCellsCount: gridCells.filter(cell => cell.character).length,
      sampleFilledCells: gridCells.filter(cell => cell.character).slice(0, 3)
    });

    this.setData({
      gridCells: gridCells,
      placedPoems: placedPoems,
      score: newScore,
      chainCount: newChainCount,
      inputPoem: '',
      inputHints: [],
      inputStatus: {
        type: 'success',
        message: placement.isFirstPoem ?
          `开局成功！"${poemText}"已放置在中央，+${totalScore}分` :
          `接龙成功！以"${placement.overlapChar}"字形成直角，+${totalScore}分`
      }
    });

    // 验证setData是否成功
    setTimeout(() => {
      console.log('setData后验证:', {
        gridCellsCount: this.data.gridCells.length,
        filledCellsCount: this.data.gridCells.filter(cell => cell.character).length,
        placedPoemsCount: this.data.placedPoems.length
      });
    }, 100);

    // 清除输入状态
    setTimeout(() => {
      this.setData({
        inputStatus: null
      });
    }, 3000);

    // 检查游戏是否结束
    this.checkGameEnd();
  },

  // 选择提示
  selectHint(e) {
    const index = e.currentTarget.dataset.index;
    const hints = [...this.data.inputHints];

    hints.forEach((hint, i) => {
      hint.selected = i === index;
    });

    const selectedHint = hints[index];
    this.setData({
      inputHints: hints,
      inputPoem: selectedHint.text
    });

    this.validateInput(selectedHint.text);
  },

  // 使用提示
  useHint() {
    if (this.data.hintCount <= 0 || this.data.placedPoems.length === 0) {
      return;
    }

    const lastPoem = this.data.placedPoems[this.data.placedPoems.length - 1];
    const config = this.data.difficultyConfig[this.data.selectedDifficulty];

    // 查找可以连接的诗句
    const possibleConnections = this.data.poemDatabase.filter(poem => {
      if (!config.dynasty.includes(poem.dynasty)) return false;
      if (poem.text.length < config.poemLength[0] || poem.text.length > config.poemLength[1]) return false;

      const poemChars = poem.text.split('');
      const lastPoemChars = lastPoem.text.split('');
      return poemChars.some(char => lastPoemChars.includes(char));
    });

    if (possibleConnections.length > 0) {
      const hintPoem = possibleConnections[Math.floor(Math.random() * possibleConnections.length)];

      this.setData({
        hintCount: this.data.hintCount - 1,
        showHintModal: true,
        hintContent: `建议诗句："${hintPoem.text}"（《${hintPoem.source}》${hintPoem.author}）`
      });
    } else {
      this.showToast('暂无可用提示', 'none');
    }
  },

  // 关闭提示
  closeHint() {
    this.setData({
      showHintModal: false
    });
  },

  // 检查游戏结束
  checkGameEnd() {
    const config = this.data.difficultyConfig[this.data.selectedDifficulty];

    // 检查是否完成目标
    if (this.data.chainCount >= config.targetChainCount) {
      this.endGame(true);
      this.showToast(`恭喜！已完成${config.targetChainCount}句接龙！`, 'success');
      return;
    }

    // 检查是否达成最长接龙链成就
    if (this.data.chainCount >= 15) {
      this.endGame(true);
      this.showToast('达成"最长接龙链"成就！', 'success');
      return;
    }

    // 检查是否还有空间
    const emptyCells = this.data.gridCells.filter(cell => cell.status === 'empty');
    if (emptyCells.length < 5) {
      this.endGame(false);
      this.showToast('空间不足，游戏结束！', 'warning');
    }
  },

  // 结束游戏
  endGame(won) {
    this.clearTimer();

    const config = this.data.difficultyConfig[this.data.selectedDifficulty];
    const gameTime = config.timeLimit - this.data.timeLeft;

    // 计算星级
    let starCount = 1;
    if (won && this.data.chainCount >= config.targetChainCount) {
      if (this.data.chainCount >= 15) {
        starCount = 3;
      } else if (this.data.chainCount >= config.targetChainCount * 1.5) {
        starCount = 3;
      } else if (this.data.chainCount >= config.targetChainCount) {
        starCount = 2;
      }
    }

    this.setData({
      gameEnded: true,
      gameWon: won,
      gameTime: gameTime,
      starCount: starCount
    });

    // 保存游戏记录
    this.saveGameRecord(won, gameTime, starCount);
  },

  // 暂停游戏
  pauseGame() {
    this.clearTimer();
    this.setData({ gamePaused: true });
  },

  // 恢复游戏
  resumeGame() {
    this.setData({ gamePaused: false });
    this.startTimer();
  },

  // 重新开始
  restartGame() {
    this.setData({
      gameStarted: false,
      gameEnded: false,
      gamePaused: false,
      inputPoem: '',
      inputHints: [],
      inputStatus: null,
      showHintModal: false
    });
  },

  // 退出游戏
  quitGame() {
    this.clearTimer();
    this.setData({
      gameStarted: false,
      gamePaused: false
    });
  },

  // 返回首页
  backToMenu() {
    wx.navigateBack();
  },

  // 显示历史
  showHistory() {
    const historyText = this.data.placedPoems.map((poem, index) =>
      `${index + 1}. ${poem.text} (+${poem.score}分)`
    ).join('\n');

    if (historyText) {
      this.setData({
        showHintModal: true,
        hintContent: `已接龙的句子：\n${historyText}`
      });
    } else {
      this.showToast('暂无接龙历史', 'none');
    }
  },

  // 开始计时
  startTimer() {
    this.clearTimer();
    this.data.timer = setInterval(() => {
      let timeLeft = this.data.timeLeft - 1;

      this.setData({
        timeLeft: timeLeft
      });

      if (timeLeft <= 0) {
        this.endGame(false);
        this.showToast('时间到！游戏结束', 'error');
      }
    }, 1000);
  },

  // 清除计时器
  clearTimer() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
      this.data.timer = null;
    }
  },

  // 保存游戏记录
  async saveGameRecord(won, gameTime, starCount) {
    try {
      await wx.request({
        url: `${app.globalData.baseUrl}/games/record`,
        method: 'POST',
        data: {
          game_type: 'poetry-link',
          score: this.data.score,
          correct_count: this.data.chainCount,
          total_count: this.data.chainCount,
          play_duration: gameTime,
          is_won: won,
          star_count: starCount,
          difficulty: this.data.selectedDifficulty,
          poem_history: this.data.placedPoems.map(p => p.text)
        }
      });
    } catch (error) {
      console.error('保存游戏记录失败:', error);
    }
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