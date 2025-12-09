// 诗词数据缓存工具
class PoemCache {
  constructor() {
    this.cache = null;
    this.cacheTimestamp = 0;
    this.cacheExpiry = 30 * 60 * 1000; // 30分钟缓存过期时间
    this.loadingPromise = null;
  }

  // 获取诗词数据（带缓存）
  async getPoems() {
    const now = Date.now();

    // 检查缓存是否有效
    if (this.cache && this.cacheTimestamp && (now - this.cacheTimestamp) < this.cacheExpiry) {
      console.log('使用缓存的诗词数据');
      return Promise.resolve(this.cache);
    }

    // 如果正在加载，返回加载Promise
    if (this.loadingPromise) {
      console.log('等待诗词数据加载完成');
      return this.loadingPromise;
    }

    // 加载新数据
    this.loadingPromise = this.loadFromServer();
    return this.loadingPromise;
  }

  // 从服务器加载诗词数据
  loadFromServer() {
    return new Promise((resolve, reject) => {
      console.log('从服务器加载诗词数据...');

      wx.request({
        url: 'http://localhost:3000/api/poems?difficulty_level=1',
        method: 'GET',
        timeout: 10000,
        success: (res) => {
          console.log('获取诗词数据响应:', res);
          console.log('响应状态码:', res.statusCode);
          console.log('响应数据:', res.data);

          // 处理429错误
          if (res.statusCode === 429) {
            console.warn('请求过于频繁，使用备用数据');
            const fallbackData = this.getFallbackData();
            resolve(fallbackData);
            return;
          }

          // 更灵活的数据验证
          let poemsData = null;

          if (res.statusCode === 200) {
            // 尝试多种可能的数据格式
            if (res.data && res.data.data && res.data.data.poems && Array.isArray(res.data.data.poems)) {
              poemsData = res.data.data.poems;
              console.log('使用格式: res.data.data.poems');
            } else if (res.data && res.data.poems && Array.isArray(res.data.poems)) {
              poemsData = res.data.poems;
              console.log('使用格式: res.data.poems');
            } else if (res.data && Array.isArray(res.data)) {
              poemsData = res.data;
              console.log('使用格式: res.data (直接数组)');
            } else if (res.data && res.data.items && Array.isArray(res.data.items)) {
              poemsData = res.data.items;
              console.log('使用格式: res.data.items');
            }
          }

          // 验证诗词数据格式
          if (poemsData && poemsData.length > 0) {
            // 检查数据结构是否包含必要字段
            const validPoems = poemsData.filter(poem => {
              return poem && (
                (poem.title || poem.name) &&
                (poem.lines || poem.content || poem.text)
              );
            });

            if (validPoems.length > 0) {
              // 标准化诗词数据格式
              const normalizedPoems = validPoems.map(poem => ({
                title: poem.title || poem.name || '无题',
                author: poem.author || poem.author_name || '未知',
                dynasty: poem.dynasty || poem.dynasty_name || '未知',
                lines: this.extractLines(poem)
              }));

              this.cache = normalizedPoems;
              this.cacheTimestamp = Date.now();

              console.log(`成功缓存 ${this.cache.length} 条格式化的诗词数据`);
              console.log('第一首诗词示例:', this.cache[0]);
              resolve(this.cache);
            } else {
              console.error('诗词数据验证失败，没有有效的诗词');
              const fallbackData = this.getFallbackData();
              resolve(fallbackData);
            }
          } else {
            console.error('诗词数据为空或格式不正确');
            console.log('原始响应:', res.data);
            const fallbackData = this.getFallbackData();
            resolve(fallbackData);
          }
        },
        fail: (err) => {
          console.error('获取诗词数据失败:', err);
          const fallbackData = this.getFallbackData();
          resolve(fallbackData);
        },
        complete: () => {
          this.loadingPromise = null;
        }
      });
    });
  }

  // 提取诗词文本行
  extractLines(poem) {
    // 尝试从不同字段提取诗句
    if (poem.lines && Array.isArray(poem.lines)) {
      return poem.lines;
    } else if (poem.content) {
      // 如果是字符串，尝试分割成句子
      if (typeof poem.content === 'string') {
        return poem.content.split(/[，。！？；]/).filter(line => line.trim().length > 0);
      } else if (Array.isArray(poem.content)) {
        return poem.content;
      }
    } else if (poem.text) {
      if (typeof poem.text === 'string') {
        return poem.text.split(/[，。！？；]/).filter(line => line.trim().length > 0);
      } else if (Array.isArray(poem.text)) {
        return poem.text;
      }
    }

    // 如果都没有，返回默认诗句
    return ['暂无诗句'];
  }

  // 获取备用数据
  getFallbackData() {
    const fallbackData = [
      {
        title: '静夜思',
        author: '李白',
        dynasty: '唐',
        lines: ['床前明月光', '疑是地上霜', '举头望明月', '低头思故乡']
      },
      {
        title: '春晓',
        author: '孟浩然',
        dynasty: '唐',
        lines: ['春眠不觉晓', '处处闻啼鸟', '夜来风雨声', '花落知多少']
      },
      {
        title: '登鹳雀楼',
        author: '王之涣',
        dynasty: '唐',
        lines: ['白日依山尽', '黄河入海流', '欲穷千里目', '更上一层楼']
      },
      {
        title: '望庐山瀑布',
        author: '李白',
        dynasty: '唐',
        lines: ['日照香炉生紫烟', '遥看瀑布挂前川', '飞流直下三千尺', '疑是银河落九天']
      },
      {
        title: '枫桥夜泊',
        author: '张继',
        dynasty: '唐',
        lines: ['月落乌啼霜满天', '江枫渔火对愁眠', '姑苏城外寒山寺', '夜半钟声到客船']
      },
      {
        title: '春夜喜雨',
        author: '杜甫',
        dynasty: '唐',
        lines: ['好雨知时节', '当春乃发生', '随风潜入夜', '润物细无声']
      },
      {
        title: '江雪',
        author: '柳宗元',
        dynasty: '唐',
        lines: ['千山鸟飞绝', '万径人踪灭', '孤舟蓑笠翁', '独钓寒江雪']
      },
      {
        title: '悯农',
        author: '李绅',
        dynasty: '唐',
        lines: ['锄禾日当午', '汗滴禾下土', '谁知盘中餐', '粒粒皆辛苦']
      }
    ];

    console.log('使用备用诗词数据');
    return fallbackData;
  }

  // 清除缓存
  clearCache() {
    this.cache = null;
    this.cacheTimestamp = 0;
    console.log('诗词缓存已清除');
  }

  // 检查是否有缓存
  hasCache() {
    const now = Date.now();
    return this.cache && this.cacheTimestamp && (now - this.cacheTimestamp) < this.cacheExpiry;
  }

  // 强制刷新
  forceRefresh() {
    this.clearCache();
    return this.getPoems();
  }
}

// 创建全局单例
const poemCache = new PoemCache();

// 微信小程序导出方式
module.exports = poemCache;