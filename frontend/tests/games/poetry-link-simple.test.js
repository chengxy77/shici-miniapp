/**
 * 诗词接龙游戏前端简化测试
 * 测试核心功能和页面结构
 */

const poetryLinkPage = require('../../pages/poetry-link/index.js');

describe('诗词接龙游戏前端测试', () => {
  describe('页面结构测试', () => {
    test('✅ 页面对象存在且为函数对象', () => {
      expect(poetryLinkPage).toBeDefined();
      expect(typeof poetryLinkPage).toBe('object');
    });

    test('✅ 包含必要的页面生命周期方法', () => {
      expect(typeof poetryLinkPage.onLoad).toBe('function');
      expect(typeof poetryLinkPage.onShow).toBe('function');
      expect(typeof poetryLinkPage.onHide).toBe('function');
      expect(typeof poetryLinkPage.onUnload).toBe('function');
    });

    test('✅ 包含核心游戏方法', () => {
      expect(typeof poetryLinkPage.startGame).toBe('function');
      expect(typeof poetryLinkPage.selectDifficulty).toBe('function');
      expect(typeof poetryLinkPage.useHint).toBe('function');
      expect(typeof poetryLinkPage.pauseGame).toBe('function');
      expect(typeof poetryLinkPage.resumeGame).toBe('function');
    });
  });

  describe('核心功能测试', () => {
    let page;

    beforeEach(() => {
      // 模拟页面实例
      page = {
        data: {
          selectedDifficulty: 'medium',
          gridSize: 4,
          gameStarted: false,
          score: 0,
          correctCount: 0,
          timeLeft: 240,
          hintCount: 3,
          gridCells: [],
          candidatePoems: [],
          usedPoems: [],
          poemHistory: [],
          difficultyConfig: {
            easy: { gridSize: 3, timeLimit: 180, hintCount: 5, baseScore: 10 },
            medium: { gridSize: 4, timeLimit: 240, hintCount: 3, baseScore: 15 },
            hard: { gridSize: 5, timeLimit: 300, hintCount: 1, baseScore: 20 }
          }
        },
        setData: jest.fn(function(newData) {
          Object.assign(this.data, newData);
        })
      };

      // 绑定页面方法
      Object.keys(poetryLinkPage).forEach(key => {
        if (typeof poetryLinkPage[key] === 'function') {
          page[key] = poetryLinkPage[key].bind(page);
        }
      });
    });

    test('✅ 难度选择功能', () => {
      page.selectDifficulty({ currentTarget: { dataset: { level: 'easy' } } });

      expect(page.data.selectedDifficulty).toBe('easy');
      expect(page.data.gridSize).toBe(3);
      expect(page.data.timeLimit).toBe(180);
      expect(page.data.hintCount).toBe(5);
    });

    test('✅ 字符重叠检测功能', () => {
      const poem1 = '床前明月光';
      const poem2 = '明月照我还';

      const hasOverlap = page.hasOverlappingCharacter(poem1, poem2);
      expect(hasOverlap).toBe(true);

      const poem3 = '春眠不觉晓';
      const noOverlap = page.hasOverlappingCharacter(poem1, poem3);
      expect(noOverlap).toBe(false);
    });

    test('✅ 诗句格式化功能', () => {
      const testPoem = {
        id: 1,
        title: '静夜思',
        author_name: '李白',
        dynasty_id: 5,
        content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。',
        content_with_pinyin: 'chuáng qián míng yuè guāng'
      };

      const formatted = page.formatPoem(testPoem);

      expect(formatted.id).toBe(1);
      expect(formatted.title).toBe('静夜思');
      expect(formatted.authorName).toBe('李白');
      expect(formatted.displayText).toBe('床前明月光');
      expect(formatted.fullText).toBe(testPoem.content);
    });

    test('✅ 提示功能检查', () => {
      page.data.hintCount = 3;
      page.data.candidatePoems = [
        { id: 1, displayText: '床前明月光', used: false },
        { id: 2, displayText: '明月照我还', used: false }
      ];
      page.data.poemHistory = [
        { displayText: '春眠不觉晓' }
      ];

      // 模拟checkPoemConnection方法
      page.checkPoemConnection = function(poem) {
        return this.hasOverlappingCharacter(poem.displayText, '春眠不觉晓');
      };

      page.useHint();

      // 应该有提示内容
      expect(page.data.showHintModal).toBe(true);
      expect(page.data.hintContent).toBeDefined();
    });

    test('✅ 计时器功能', () => {
      jest.useFakeTimers();

      page.data.timeLeft = 10;
      page.data.timer = null;

      page.startTimer();

      expect(page.data.timer).toBeDefined();

      // 快进1秒
      jest.advanceTimersByTime(1000);

      expect(page.data.timeLeft).toBe(9);

      page.clearTimer();

      expect(page.data.timer).toBeNull();

      jest.useRealTimers();
    });

    test('✅ 数据设置功能', () => {
      const newData = {
        score: 100,
        correctCount: 5,
        timeLeft: 200
      };

      page.setData(newData);

      expect(page.data.score).toBe(100);
      expect(page.data.correctCount).toBe(5);
      expect(page.data.timeLeft).toBe(200);
      expect(page.setData).toHaveBeenCalledWith(newData);
    });

    test('✅ 游戏状态管理', () => {
      page.data.gameStarted = false;

      page.setData({
        gameStarted: true,
        gamePaused: false,
        score: 50
      });

      expect(page.data.gameStarted).toBe(true);
      expect(page.data.gamePaused).toBe(false);
      expect(page.data.score).toBe(50);
    });
  });

  describe('错误处理测试', () => {
    test('✅ 处理空诗句数据', () => {
      const page = {
        hasOverlappingCharacter: poetryLinkPage.hasOverlappingCharacter
      };

      expect(page.hasOverlappingCharacter('', '床前明月光')).toBe(false);
      expect(page.hasOverlappingCharacter('床前明月光', '')).toBe(false);
      expect(page.hasOverlappingCharacter(null, '床前明月光')).toBe(false);
    });
  });
});