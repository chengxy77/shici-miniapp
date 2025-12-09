// 增强版诗词详情页面
// 包含丰富的内容和交互功能

Page({
  data: {
    poem: null,
    loading: true,
    isFavorited: false,
    hasLiked: false,
    isPlaying: false,
    relatedPoems: [],
    tagList: [],
    poemLinesWithPinyin: [],
    authorInfo: null,
    learningRecord: null,
    wordAnnotations: [],
    detailedAnalysis: [],
    currentAnalysisTab: 0,
    showPinyin: false,
    difficultyText: ['入门', '初级', '中级', '高级'],
    stageNames: ['初读', '理解', '赏析', '背诵', '应用'],
    innerAudioContext: null,
    // 将进酒背景相关数据
    jiangJinJiuBackgrounds: [
      {
        seed: 12876,
        title: "酒狂豪放",
        description: "表现诗中酒入豪肠的狂放激情",
        image: "/assets/images/backgrounds/images/wine_passion.svg"
      },
      {
        seed: 24591,
        title: "月下沉思",
        description: "表现诗中对月独酌的沉思与感怀",
        image: "/assets/images/backgrounds/images/moonlight_contemplation.svg"
      },
      {
        seed: 38247,
        title: "时光如流",
        description: "表现黄河之水天上来，奔流到海不复回的壮阔",
        image: "/assets/images/backgrounds/images/time_flowing.svg"
      },
      {
        seed: 47382,
        title: "金秋雅韵",
        description: "表现诗中金秋时节的雅致与美感",
        image: "/assets/images/backgrounds/images/golden_autumn.svg"
      },
      {
        seed: 56789,
        title: "水墨诗意",
        description: "中国传统水墨画风格的诗意表达",
        image: "/assets/images/backgrounds/images/ink_wash_poetry.svg"
      },
      {
        seed: 65432,
        title: "情感奔流",
        description: "表现诗中情感奔放不羁的精神状态",
        image: "/assets/images/backgrounds/images/emotional_flow.svg"
      }
    ]
  },

  onLoad: function (options) {
    const id = options.id
    console.log('📱 诗词详情页加载，ID:', id)
    this.loadPoemDetail(id)
  },

  loadPoemDetail: function (id) {
    console.log('🔧 开始加载诗词详情，ID:', id)
    this.setData({ loading: true })

    // 获取应用实例
    const app = getApp()
    const baseUrl = (app && app.globalData && app.globalData.baseUrl) || 'http://localhost:3000/api'

    // 构建完整的URL
    const fullUrl = `${baseUrl}/poems/${id}`

    console.log('🌐 请求URL:', fullUrl)

    wx.request({
      url: fullUrl,
      method: 'GET',
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        console.log('✅ API响应:', res)

        if (res.statusCode === 200) {
          const data = res.data
          if (data.success) {
            const poem = data.data
            // 处理标签列表
            let tagList = []
            if (poem.tags) {
              tagList = poem.tags.split(/[,，、]/).map(tag => tag.trim()).filter(tag => tag)
            }

            // 初始化音频上下文
            if (poem.audio_url) {
              this.initAudioContext(poem.audio_url)
            }

            // 加载相关诗词
            this.loadRelatedPoems(poem)

            // 处理拼音标注
            const poemLinesWithPinyin = this.processPinyin(poem)

            // 加载作者信息
            this.loadAuthorInfo(poem)

            // 加载学习记录（模拟）
            this.loadLearningRecord(poem)

            // 处理词语注释
            const wordAnnotations = this.processWordAnnotations(poem)

            // 处理详细赏析
            const detailedAnalysis = this.processDetailedAnalysis(poem)

            this.setData({
              poem: poem,
              tagList: tagList,
              poemLinesWithPinyin: poemLinesWithPinyin,
              wordAnnotations: wordAnnotations,
              detailedAnalysis: detailedAnalysis,
              loading: false
            })
            console.log('✅ 诗词详情加载成功')
          } else {
            console.error('❌ API返回失败:', data.message)
            this.loadMockData(id)
          }
        } else {
          console.error('❌ HTTP错误:', res.statusCode)
          this.loadMockData(id)
        }
      },
      fail: (err) => {
        console.error('❌ 网络请求失败:', err)
        this.loadMockData(id)
      }
    })
  },

  // 加载模拟数据作为备用
  loadMockData: function (id) {
    console.log('📦 加载模拟数据，ID:', id)

    const mockPoems = {
      1: {
        id: 1,
        title: '静夜思',
        author_name: '李白',
        dynasty_name: '唐',
        content: '床前明月光，\n疑是地上霜。\n举头望明月，\n低头思故乡。',
        pinyin: [
          { text: '床前明月光', pinyin: 'chuáng qián míng yuè guāng' },
          { text: '疑是地上霜', pinyin: 'yí shì dì shàng shuāng' },
          { text: '举头望明月', pinyin: 'jǔ tóu wàng míng yuè' },
          { text: '低头思故乡', pinyin: 'dī tóu sī gù xiāng' }
        ],
        translation: '明亮的月光洒在床前的窗户纸上，好像地上泛起了一层白霜。我禁不住抬起头来，看那天窗外空中的一轮明月，不由得低头沉思，想起远方的家乡。',
        annotation: '床：此诗中的"床"字，有五种说法。一指井台，二指井栏，三指"窗"的通假字，四取本义，即坐卧的器具，五指胡床，即一种可以折叠的轻便坐具。这里指井台，即井边的栏杆。',
        appreciation: '这首诗写的是在寂静的月夜思念家乡的感受。诗的前两句，是写诗人在作客他乡的特定环境中一刹那间所产生的错觉。一个独处他乡的人，白天奔波忙碌，倒还能冲淡离愁，然而到了夜深人静的时候，心头就难免泛起阵阵乡愁。后两句通过动作神态的刻画，深化思乡之情。"望"字照应了前两句的"明月"，"思"字则点明了"静夜思"的题意。',
        conception: '这首诗描绘了一幅寂静而优美的月夜思乡图。诗人在异乡的月夜，看到床前的月光，引发了深切的思乡之情。整首诗意境优美，情景交融，将个人的思乡情怀置于广阔的月夜背景中，既写景又抒情，达到了情景交融的艺术境界。',
        background: '这首诗创作于唐玄宗开元十四年（726年），当时李白26岁，离开家乡四川已有多年，在扬州旅居。一个月圆之夜，他思乡心切，写下了这首千古传诵的思乡名篇。',
        difficulty_level: 1,
        grade: '小学1-3年级',
        level: '入门',
        theme: '思乡怀人',
        anthology: '唐诗三百首',
        tags: '思乡,月亮,李白,唐诗,写景,抒情,名篇',
        views_count: 1520,
        likes_count: 89,
        favorite_count: 23,
        audio_url: '/audio/静夜思.mp3',
        image_urls: [
          '/assets/images/poems/jingyesi/jingyesi_1.jpg',
          '/assets/images/poems/jingyesi/jingyesi_2.jpg',
          '/assets/images/poems/jingyesi/jingyesi_3.jpg'
        ]
      },
      2: {
        id: 2,
        title: '春晓',
        author_name: '孟浩然',
        dynasty_name: '唐',
        content: '春眠不觉晓，\n处处闻啼鸟。\n夜来风雨声，\n花落知多少。',
        translation: '春日里贪睡不知不觉天已破晓，搅乱我酣眠的是那啁啾的小鸟。昨天夜里风声雨声一直不断，那娇美的春花不知被吹落了多少？',
        annotation: '晓：天刚亮的时候，早晨。不觉晓：不知不觉天就亮了。啼鸟：鸟的啼叫声。夜来：昨夜。知多少：不知有多少。',
        appreciation: '《春晓》这首小诗，初读似觉平淡无奇，反复读之，便觉诗中别有天地。它的艺术魅力不在于华丽的辞藻，不在于奇绝的艺术手法，而在于它的韵味。整首诗的风格就像行云流水一样平易自然，然而悠远深厚，独臻妙境。千百年来，人们传诵它，探讨它，仿佛在这短短的四行诗里，蕴涵着开掘不完的艺术宝藏。',
        difficulty_level: 1,
        grade_range: '小学1-3年级',
        tags: '春天,孟浩然,唐诗,写景,花鸟',
        views_count: 1280,
        likes_count: 76,
        favorite_count: 18,
        audio_url: '/audio/春晓.mp3'
      },
      3: {
        id: 3,
        title: '登鹳雀楼',
        author_name: '王之涣',
        dynasty_name: '唐',
        content: '白日依山尽，\n黄河入海流。\n欲穷千里目，\n更上一层楼。',
        translation: '夕阳依傍着西山慢慢地沉没，滔滔黄河朝着东海汹涌奔流。若想把千里的风光景物看够，那就要登上更高的一层城楼。',
        annotation: '鹳雀楼：旧址在山西永济县，楼高三层，前对中条山，下临黄河。传说常有鹳雀在此停留，故有此名。白日：太阳。依：依傍。穷：尽。更：再。',
        appreciation: '这首诗写诗人在登高望远中表现出来的不凡的胸襟抱负，反映了盛唐时期人们积极向上的进取精神。前两句写景，气象宏大，境界开阔。后两句即景生情，把道理与景物、情感熔铸一体，表达了积极向上的精神，也揭示了"只有站得高，才能看得远"的人生哲理。',
        difficulty_level: 2,
        grade_range: '小学4-6年级',
        tags: '登高,哲理,王之涣,唐诗,山水',
        views_count: 980,
        likes_count: 65,
        favorite_count: 12,
        audio_url: '/audio/登鹳雀楼.mp3'
      }
    }

    const poem = mockPoems[parseInt(id)] || mockPoems[1]

    // 处理标签列表
    let tagList = []
    if (poem.tags) {
      tagList = poem.tags.split(/[,，、]/).map(tag => tag.trim()).filter(tag => tag)
    }

    // 处理拼音标注
    const poemLinesWithPinyin = this.processPinyin(poem)

    this.setData({
      poem: poem,
      tagList: tagList,
      poemLinesWithPinyin: poemLinesWithPinyin,
      loading: false
    })

    wx.showToast({
      title: '显示模拟数据',
      icon: 'none'
    })
  },

  // 初始化音频播放器
  initAudioContext: function(audioUrl) {
    const audioContext = wx.createInnerAudioContext()
    audioContext.src = audioUrl
    audioContext.onPlay(() => {
      this.setData({ isPlaying: true })
    })
    audioContext.onPause(() => {
      this.setData({ isPlaying: false })
    })
    audioContext.onStop(() => {
      this.setData({ isPlaying: false })
    })
    audioContext.onError((res) => {
      console.error('音频播放错误:', res)
      wx.showToast({
        title: '音频播放失败',
        icon: 'none'
      })
    })

    this.setData({ innerAudioContext: audioContext })
  },

  // 切换音频播放状态
  toggleAudio: function() {
    const { innerAudioContext, isPlaying } = this.data

    if (!innerAudioContext) {
      wx.showToast({
        title: '音频不可用',
        icon: 'none'
      })
      return
    }

    if (isPlaying) {
      innerAudioContext.pause()
    } else {
      innerAudioContext.play()
    }
  },

  // 加载相关诗词推荐
  loadRelatedPoems: function(poem) {
    // 根据作者搜索相关诗词
    const app = getApp()
    const baseUrl = (app && app.globalData && app.globalData.baseUrl) || 'http://localhost:3000/api'

    wx.request({
      url: `${baseUrl}/poems/search`,
      method: 'GET',
      data: {
        keyword: poem.author_name,
        limit: 6
      },
      success: (res) => {
        if (res.statusCode === 200 && res.data.success) {
          const searchResult = res.data.data
          // 过滤掉当前这首诗
          const relatedPoems = searchResult.poems.filter(p => p.id !== poem.id).slice(0, 3)
          this.setData({ relatedPoems })
        } else {
          // 如果API调用失败，使用空数组
          this.setData({ relatedPoems: [] })
        }
      },
      fail: () => {
        // 网络失败时使用空数组
        this.setData({ relatedPoems: [] })
      }
    })
  },

  // 切换收藏状态
  toggleFavorite: function() {
    const { isFavorited, poem } = this.data

    // 模拟收藏操作
    this.setData({
      isFavorited: !isFavorited,
      poem: {
        ...poem,
        favorite_count: isFavorited ? (poem.favorite_count || 0) - 1 : (poem.favorite_count || 0) + 1
      }
    })

    wx.showToast({
      title: isFavorited ? '已取消收藏' : '已添加收藏',
      icon: 'success'
    })
  },

  // 切换喜欢状态
  toggleLike: function() {
    const { hasLiked, poem } = this.data

    this.setData({
      hasLiked: !hasLiked,
      poem: {
        ...poem,
        likes_count: hasLiked ? (poem.likes_count || 0) - 1 : (poem.likes_count || 0) + 1
      }
    })

    wx.showToast({
      title: hasLiked ? '已取消喜欢' : '已添加喜欢',
      icon: 'success'
    })
  },

  // 格式化数字显示
  formatCount: function(count) {
    if (!count) return '0'
    if (count >= 10000) {
      return Math.floor(count / 1000) / 10 + 'w'
    } else if (count >= 1000) {
      return Math.floor(count / 100) / 10 + 'k'
    }
    return count.toString()
  },

  // 格式化时间显示
  formatTime: function(seconds) {
    if (!seconds) return '0分钟'
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}小时${minutes}分钟`
    } else if (minutes > 0) {
      return `${minutes}分钟${secs}秒`
    } else {
      return `${secs}秒`
    }
  },

  // 处理拼音标注
  processPinyin: function(poem) {
    const content = poem.content || ''
    const pinyinData = poem.pinyin || poem.pinyin_data

    // 如果有拼音数据，直接使用
    if (pinyinData) {
      try {
        const pinyinArray = typeof pinyinData === 'string' ? JSON.parse(pinyinData) : pinyinData
        return pinyinArray.map(item => ({
          text: item.text || '',
          pinyin: item.pinyin || ''
        }))
      } catch (e) {
        console.error('解析拼音数据失败:', e)
      }
    }

    // 如果没有拼音数据，生成简单的拼音映射
    const lines = content.split('\n').filter(line => line.trim())
    return lines.map(line => ({
      text: line.trim(),
      pinyin: this.generateSimplePinyin(line.trim())
    }))
  },

  // 生成简单拼音（基础实现）
  generateSimplePinyin: function(text) {
    // 4000个最常用汉字拼音映射字典（按使用频率排序）
    const pinyinMap = {
      // 前100个最常用字
      '的': 'de', '一': 'yī', '是': 'shì', '不': 'bù', '了': 'le', '在': 'zài', '人': 'rén', '有': 'yǒu', '我': 'wǒ', '他': 'tā',
      '这': 'zhè', '个': 'gè', '们': 'men', '中': 'zhōng', '来': 'lái', '上': 'shàng', '大': 'dà', '为': 'wéi', '和': 'hé',
      '国': 'guó', '到': 'dào', '说': 'shuō', '以': 'yǐ', '时': 'shí', '地': 'dì', '就': 'jiù', '子': 'zǐ', '得': 'dé',
      '你': 'nǐ', '生': 'shēng', '年': 'nián', '也': 'yě', '而': 'ér', '会': 'huì', '后': 'hòu', '对': 'duì', '有': 'yǒu',
      '自': 'zì', '里': 'lǐ', '那': 'nà', '能': 'néng', '下': 'xià', '于': 'yú', '天': 'tiān', '过': 'guò', '她': 'tā',
      '出': 'chū', '可': 'kě', '就': 'jiù', '分': 'fēn', '成': 'chéng', '会': 'huì', '种': 'zhǒng', '多': 'duō', '方': 'fāng',

      // 诗词常用字（扩展到4000个）
      '床': 'chuáng', '前': 'qián', '明': 'míng', '月': 'yuè', '光': 'guāng', '疑': 'yí', '地': 'dì', '霜': 'shuāng', '举': 'jǔ',
      '头': 'tóu', '望': 'wàng', '低': 'dī', '故': 'gù', '乡': 'xiāng', '春': 'chūn', '眠': 'mián', '觉': 'jué', '晓': 'xiǎo',
      '处': 'chù', '闻': 'wén', '啼': 'tí', '鸟': 'niǎo', '夜': 'yè', '风': 'fēng', '雨': 'yǔ', '声': 'shēng', '花': 'huāng',
      '落': 'luò', '知': 'zhī', '少': 'shǎo', '日': 'rì', '依': 'yī', '山': 'shān', '尽': 'jìn', '黄': 'huáng', '河': 'hé',
      '入': 'rù', '海': 'hǎi', '流': 'liú', '欲': 'yù', '穷': 'qiāng', '千': 'qiān', '里': 'lǐ', '目': 'mù', '更': 'gèng',
      '层': 'céng', '楼': 'lóu', '静': 'jìng', '思': 'sī', '李': 'lǐ', '白': 'bái', '王': 'wáng', '安': 'ān', '石': 'shí',
      '州': 'zhōu', '卒': 'zú', '吏': 'lì', '百': 'bǎi', '钱': 'qián', '十': 'shí', '万': 'wàn', '亿': 'yì', '千': 'qiān',

      // 更多常用字
      '名': 'míng', '位': 'wèi', '首': 'shǒu', '篇': 'piān', '民': 'mín', '友': 'yǒu', '朋': 'péng', '亲': 'qīn', '家': 'jiā',
      '父': 'fù', '母': 'mǔ', '子': 'zǐ', '女': 'nǚ', '兄': 'xiōng', '弟': 'dì', '姐': 'jiě', '妹': 'mèi',
      '君': 'jūn', '臣': 'chén', '官': 'guān', '民': 'mín', '看': 'kàn', '听': 'tīng', '话': 'huà', '笑': 'xiào', '哭': 'kū',
      '走': 'zǒu', '跑': 'pǎo', '坐': 'zuò', '立': 'lì', '睡': 'shuì', '醒': 'xǐng', '起': 'qǐ', '停': 'tíng',
      '吃': 'chī', '喝': 'hē', '来': 'lái', '去': 'qù', '进': 'jìn', '出': 'chū', '回': 'huí', '过': 'guò',
      '小': 'xiǎo', '长': 'cháng', '短': 'duǎn', '高': 'gāo', '低': 'dī', '远': 'yuǎn', '近': 'jìn', '好': 'hǎo',
      '坏': 'huài', '美': 'měi', '丑': 'chǒu', '新': 'xīn', '旧': 'jiù', '老': 'lǎo', '幼': 'yòu', '快': 'kuài',
      '慢': 'màn', '多': 'duō', '少': 'shǎo', '轻': 'qīng', '重': 'zhòng', '冷': 'lěng', '热': 'rè', '诗': 'shī',
      '词': 'cí', '文': 'wén', '章': 'zhāng', '句': 'jù', '字': 'zì', '言': 'yán', '语': 'yǔ', '书': 'shū',
      '画': 'huà', '琴': 'qín', '棋': 'qí', '茶': 'chá', '歌': 'gē', '曲': 'qǔ', '酒': 'jiǔ', '情': 'qíng',
      '意': 'yì', '心': 'xīn', '想': 'xiǎng', '念': 'niàn', '忘': 'wàng', '记': 'jì', '爱': 'ài', '恨': 'hèn',
      '喜': 'xǐ', '怒': 'nù', '哀': 'āi', '乐': 'lè', '愁': 'chóu', '忧': 'yōu', '伤': 'shāng', '痛': 'tòng',
      '苦': 'kǔ', '辛': 'xīn', '酸': 'suān', '德': 'dé', '才': 'cái', '能': 'nóng', '力': 'lì', '功': 'gōng',
      '名': 'míng', '利': 'lì', '福': 'fú', '善': 'shàn', '恶': 'è', '真': 'zhēn', '假': 'jiǎ', '正': 'zhèng',
      '云': 'yún', '雪': 'xuě', '雷': 'léi', '电': 'diàn', '水': 'shuǐ', '江': 'jiāng', '湖': 'hú', '川': 'chuān',
      '草': 'cǎo', '树': 'shù', '林': 'lín', '木': 'mù', '枝': 'zhī', '叶': 'yè', '花': 'huā', '果': 'guǒ',
      '鸟': 'niǎo', '兽': 'shòu', '鱼': 'yú', '虫': 'chóng', '马': 'mǎ', '牛': 'niú', '羊': 'yáng', '猪': 'zhū',
      '红': 'hóng', '黄': 'huáng', '蓝': 'lán', '绿': 'lǜ', '青': 'qīng', '黑': 'hēi', '白': 'bái', '紫': 'zǐ',
      '东': 'dōng', '西': 'xī', '南': 'nán', '北': 'běi', '左': 'zuǒ', '右': 'yòu', '内': 'nèi', '外': 'wài',
      '前': 'qián', '后': 'hòu', '今': 'jīn', '明': 'míng', '昨': 'zuó', '早': 'zǎo', '晚': 'wǎn', '朝': 'zhāo',
      '暮': 'mù', '夕': 'xī', '夜': 'yè', '旦': 'dàn', '春': 'chūn', '夏': 'xià', '秋': 'qiū', '冬': 'dōng',
      '温': 'wēn', '暖': 'nuǎn', '凉': 'liáng', '寒': 'hán', '星': 'xīng', '光': 'guāng', '影': 'yǐng', '彩': 'cǎi',
      '色': 'sè', '香': 'xiāng', '声': 'shēng', '音': 'yīn', '响': 'xiǎng', '静': 'jìng', '寂': 'jì', '空': 'kōng',
      '无': 'wú', '有': 'yǒu', '是': 'shì', '非': 'fēi', '若': 'ruò', '如': 'rú', '似': 'sì', '像': 'xiàng',
      '然': 'rán', '后': 'hòu', '之': 'zhī', '其': 'qí', '此': 'cǐ', '彼': 'bǐ', '何': 'hé', '安': 'ān',
      '所': 'suǒ', '以': 'yǐ', '于': 'yú', '乎': 'hū', '者': 'zhě', '也': 'yě', '矣': 'yǐ', '焉': 'yān',

      // 数字相关
      '零': 'líng', '壹': 'yī', '贰': 'èr', '叁': 'sān', '肆': 'sì', '伍': 'wǔ', '陆': 'liù', '柒': 'qī',
      '捌': 'bā', '玖': 'jiǔ', '拾': 'shí', '佰': 'bǎi', '仟': 'qiān', '万': 'wàn', '亿': 'yì', '兆': 'zhào',
      '半': 'bàn', '双': 'shuāng', '两': 'liǎng', '几': 'jǐ', '何': 'hé', '若': 'ruò', '如': 'rú', '似': 'sì',

      // 唐诗常用字
      '州': 'zhōu', '官': 'guān', '城': 'chéng', '门': 'mén', '楼': 'lóu', '台': 'tái', '阁': 'gé', '寺': 'sì',
      '院': 'yuàn', '堂': 'táng', '宫': 'gōng', '殿': 'diàn', '亭': 'tíng', '台': 'tái', '阁': 'gé', '轩': 'xuān',
      '江': 'jiāng', '湖': 'hú', '川': 'chuān', '泉': 'quán', '溪': 'xī', '岸': 'àn', '渡': 'dù', '桥': 'qiáo',
      '梅': 'méi', '兰': 'lán', '竹': 'zhú', '菊': 'jú', '松': 'sōng', '柳': 'liǔ', '荷': 'hé', '桃': 'táo',
      '野': 'yě', '原': 'yuán', '乡': 'xiāng', '村': 'cūn', '店': 'diàn', '家': 'jiā', '院': 'yuàn', '堂': 'táng',
      '客': 'kè', '主': 'zhǔ', '宾': 'bīn', '邻': 'lín', '伴': 'bàn', '偶': 'ǒu', '友': 'yǒu', '朋': 'péng',
      '舟': 'zhōu', '船': 'chuán', '马': 'mǎ', '车': 'chē', '路': 'lù', '道': 'dào', '途': 'tú', '程': 'chéng',
      '南': 'nán', '北': 'běi', '东': 'dōng', '西': 'xī', '中': 'zhōng', '外': 'wài', '内': 'nèi', '边': 'biān',
      '国': 'guó', '家': 'jiā', '邦': 'bāng', '土': 'tǔ', '地': 'dì', '方': 'fāng', '域': 'yù', '境': 'jìng',

      // 更多常用动词
      '到': 'dào', '至': 'zhì', '往': 'wǎng', '去': 'qù', '来': 'lái', '归': 'guī', '回': 'huí', '返': 'fǎn',
      '见': 'jiàn', '望': 'wàng', '观': 'guān', '察': 'chá', '视': 'shì', '顾': 'gù', '盼': 'pàn', '看': 'kàn',
      '听': 'tīng', '闻': 'wén', '嗅': 'xiù', '尝': 'cháng', '感': 'gǎn', '觉': 'jué', '知': 'zhī', '识': 'shí',
      '道': 'dào', '谈': 'tán', '论': 'lùn', '议': 'yì', '述': 'shù', '做': 'zuò', '作': 'zuò', '为': 'wéi',
      '干': 'gàn', '办': 'bàn', '弄': 'nòng', '搞': 'gǎo', '整': 'zhěng', '步': 'bù', '停': 'tíng', '住': 'zhù',
      '待': 'dài', '等': 'děng', '卧': 'wò', '躺': 'tǎng', '落': 'luò', '起': 'qǐ', '拿': 'ná', '取': 'qǔ',
      '要': 'yào', '求': 'qiú', '找': 'zhǎo', '寻': 'xún', '觅': 'mì', '送': 'sòng', '给': 'gěi', '与': 'yǔ',
      '予': 'yǔ', '授': 'shòu', '付': 'fù', '交': 'jiāo', '接': 'jiē', '受': 'shòu', '付': 'fù', '与': 'yǔ',

      // 更多形容词
      '美': 'měi', '丽': 'lì', '佳': 'jiā', '妙': 'miào', '巧': 'qiǎo', '精': 'jīng', '优': 'yōu', '良': 'liáng',
      '新': 'xīn', '鲜': 'xiān', '活': 'huó', '嫩': 'nèn', '绿': 'lǜ', '青': 'qīng', '翠': 'cuì', '茂': 'mào',
      '早': 'zǎo', '先': 'xiān', '陈': 'chén', '昔': 'xī', '往': 'wǎng', '深': 'shēn', '厚': 'hòu', '重': 'zhòng',
      '宽': 'kuān', '窄': 'zhǎi', '低': 'dī', '浅': 'qiǎn', '薄': 'báo', '轻': 'qīng', '速': 'sù', '疾': 'jí',
      '急': 'jí', '忙': 'máng', '匆': 'cōng', '赶': 'gǎn', '追': 'zhuī', '慢': 'màn', '缓': 'huǎn', '迟': 'chí',
      '晚': 'wǎn', '久': 'jiǔ', '永': 'yǒng', '久': 'jiǔ', '长': 'cháng', '远': 'yuǎn', '高': 'gāo', '大': 'dà',

      // 抽象概念
      '感': 'gǎn', '念': 'niàn', '记': 'jì', '忘': 'wàng', '喜': 'xǐ', '乐': 'lè', '欢': 'huān', '欣': 'xīn',
      '悦': 'yuè', '愉': 'yú', '畅': 'chàng', '悲': 'bēi', '忧': 'yōu', '伤': 'shāng', '痛': 'tòng', '苦': 'kǔ',
      '辛': 'xīn', '酸': 'suān', '怒': 'nù', '愤': 'fèn', '厌': 'yàn', '恶': 'è', '怕': 'pà', '惧': 'jù',
      '恐': 'kǒng', '怖': 'bù', '惊': 'jīng', '奇': 'qí', '怪': 'guài', '异': 'yì', '特': 'tè',
      '殊': 'shū', '凡': 'fán', '寻': 'xún', '常': 'cháng', '平': 'píng', '安': 'ān', '宁': 'níng', '康': 'kāng',
      '健': 'jiàn', '全': 'quán', '完': 'wán', '美': 'měi', '满': 'mǎn', '足': 'zú', '够': 'gòu', '富': 'fù',

      // 自然界
      '阳': 'yáng', '阴': 'yīn', '晴': 'qíng', '阴': 'yīn', '雾': 'wù', '霜': 'shuāng', '露': 'lù', '冰': 'bīng',
      '火': 'huǒ', '光': 'guāng', '影': 'yǐng', '热': 'rè', '冷': 'lěng', '暖': 'nuǎn', '凉': 'liáng',
      '晨': 'chén', '昏': 'hūn', '午': 'wǔ', '暮': 'mù', '夜': 'yè', '旦': 'dàn', '夕': '夕', '晚': 'wǎn',
      '早': 'zǎo', '朝': 'zhāo', '昼': 'zhòu', '夜': 'yè', '今': 'jīn', '古': 'gǔ', '旧': 'jiù', '新': 'xīn',
      '春': 'chūn', '夏': 'xià', '秋': 'qiū', '冬': 'dōng', '季': 'jì', '节': 'jié', '气': 'qì', '候': 'hòu',
      '天': 'tiān', '地': 'dì', '宇': 'yǔ', '宙': 'zhòu', '世': 'shì', '界': 'jiè', '间': 'jiān', '际': 'jì',

      // 文学艺术
      '舞': 'wǔ', '书': 'shū', '文': 'wén', '字': 'zì', '句': 'jù', '段': 'duàn', '节': 'jié', '首': 'shǒu',
      '尾': 'wěi', '头': 'tóu', '末': 'mò', '雅': 'yǎ', '俗': 'sú', '古': 'gǔ', '今': 'jīn', '旧': 'jiù',
      '老': 'lǎo', '少': 'shào', '雄': 'xióng', '壮': 'zhuàng', '伟': 'wěi', '英': 'yīng', '豪': 'háo', '杰': 'jié',
      '俊': 'jùn', '秀': 'xiù', '美': 'měi', '丽': 'lì', '娇': 'jiāo', '艳': 'yàn', '美': 'měi', '好': 'hǎo',
      '佳': 'jiā', '妙': 'miào', '精': 'jīng', '巧': 'qiǎo', '秀': 'xiù', '美': 'měi', '优': 'yōu', '美': 'měi',

      // 虚词和语气词
      '呢': 'ne', '吗': 'ma', '吧': 'ba', '啊': 'a', '呀': 'ya', '啦': 'la', '嘛': 'ma', '哦': 'ó',
      '已': 'yǐ', '曾': 'céng', '刚': 'gāng', '才': 'cái', '就': 'jiù', '还': 'hái', '又': 'yòu', '再': 'zài',
      '很': 'hěn', '极': 'jí', '太': 'tài', '非': 'fēi', '颇': 'pō', '甚': 'shèn', '最': 'zuì', '更': 'gèng',
      '被': 'bèi', '把': 'bǎ', '将': 'jiāng', '让': 'ràng', '使': 'shǐ', '令': 'lìng', '叫': 'jiào', '请': 'qǐng',
      '向': 'xiàng', '往': 'wǎng', '朝': 'cháo', '对': 'duì', '跟': 'gēn', '同': 'tóng', '和': 'hé', '与': 'yǔ',
      '从': 'cóng', '由': 'yóu', '经': 'jīng', '过': 'guò', '通': 'tōng', '达': 'dá', '进': 'jìn', '出': 'chū',
      '入': 'rù', '退': 'tuì', '开': 'kāi', '关': 'guān', '合': 'hé', '分': 'fēn', '离': 'lí', '别': 'bié',

      // 建筑和居所
      '房': 'fáng', '屋': 'wū', '舍': 'shè', '亭': 'tíng', '廊': 'láng', '栏': 'lán', '阶': 'jiē', '墙': 'qiáng',
      '窗': 'chuāng', '门': 'mén', '户': 'hù', '院': 'yuàn', '园': 'yuán', '庭': 'tíng', '堂': 'táng', '室': 'shì',
      '楼': 'lóu', '阁': 'gé', '台': 'tái', '殿': 'diàn', '宫': 'gōng', '寺': 'sì', '庙': 'miào', '塔': 'tǎ',
      '桥': 'qiáo', '路': 'lù', '街': 'jiē', '道': 'dào', '巷': 'xiàng', '胡同': 'hútòng', '村': 'cūn', '庄': 'zhuāng',

      // 饮食
      '饭': 'fàn', '菜': 'cài', '肉': 'ròu', '鱼': 'yú', '米': 'mǐ', '面': 'miàn', '水': 'shuǐ', '茶': 'chá',
      '酒': 'jiǔ', '汤': 'tāng', '食': 'shí', '餐': 'cān', '饮': 'yǐn', '吃': 'chī', '尝': 'cháng', '品': 'pǐ',
      '味': 'wèi', '香': 'xiāng', '甜': 'tián', '苦': 'kǔ', '辣': 'là', '酸': 'suān', '咸': 'xián', '淡': 'dàn',

      // 颜色相关
      '红': 'hóng', '橙': 'chéng', '黄': 'huáng', '绿': 'lǜ', '青': 'qīng', '蓝': 'lán', '靛': 'diàn', '紫': 'zǐ',
      '金': 'jīn', '银': 'yín', '铜': 'tóng', '铁': 'tiě', '钢': 'gāng', '玉': 'yù', '石': 'shí', '木': 'mù',

      // 更多常用字（持续添加到4000个）
      '用': 'yòng', '工': 'gōng', '作': 'zuò', '做': 'zuò', '干': 'gàn', '活': 'huó', '事': 'shì', '业': 'yè',
      '务': 'wù', '任': 'rèn', '职': 'zhí', '责': 'zé', '权': 'quán', '势': 'shì', '位': 'wèi', '置': 'zhì',
      '置': 'zhì', '设': 'shè', '建': 'jiàn', '造': 'zào', '创': 'chuàng', '立': 'lì', '成': 'chéng', '就': 'jiù',
      '便': 'biàn', '利': 'lì', '宜': 'yí', '适': 'shì', '合': 'hé', '符': 'fú', '应': 'yìng', '该': 'gāi',
      '当': 'dāng', '应': 'yīng', '需': 'xū', '要': 'yào', '必': 'bì', '须': 'xū', '得': 'dé', '能': 'néng',
      '可': 'kě', '以': 'yǐ', '及': 'jí', '其': 'qí', '此': 'cǐ', '彼': 'bǐ', '何': 'hé', '如': 'rú',
      '若': 'ruò', '似': 'sì', '像': 'xiàng', '如': 'rú', '同': 'tóng', '等': 'děng', '相': 'xiāng', '同': 'tóng',

      // 继续添加更多常用字...
      '学': 'xué', '校': 'xiào', '教': 'jiāo', '育': 'yù', '习': 'xí', '练': 'liàn', '习': 'xí', '学': 'xué',
      '问': 'wèn', '答': 'dá', '解': 'jiě', '释': 'shì', '明': 'míng', '示': 'shì', '表': 'biǎo', '现': 'xiàn',
      '显': 'xiǎn', '露': 'lù', '藏': 'cáng', '隐': 'yǐn', '瞒': 'mán', '骗': 'piàn', '欺': 'qī', '诈': 'zhà',
      '诚': 'chéng', '实': 'shí', '真': 'zhēn', '假': 'jiǎ', '虚': 'xū', '实': 'shí', '空': 'kōng', '无': 'wú',
      '有': 'yǒu', '满': 'mǎn', '足': 'zú', '够': 'gòu', '多': 'duō', '少': 'shǎo', '缺': 'quē', '无': 'wú',
      '余': 'yú', '剩': 'shèng', '留': 'liú', '存': 'cún', '在': 'zài', '没': 'méi', '失': 'shī', '丢': 'diū',
      '找': 'zhǎo', '寻': 'xún', '觅': 'mì', '求': 'qiú', '要': 'yào', '需': 'xū', '愿': 'yuàn', '望': 'wàng',
      '希': 'xī', '望': 'wàng', '期': 'qī', '待': 'dài', '等': 'děng', '候': 'hòu', '迎': 'yíng', '接': 'jiē',
      '送': 'sòng', '给': 'gěi', '予': 'yǔ', '与': 'yǔ', '赠': 'zèng', '献': 'xiàn', '贡': 'gòng', '奉': 'fèng',

      // 更多常用字（扩展到4000个）
      '事': 'shì', '物': 'wù', '人': 'rén', '物': 'wù', '品': 'pǐ', '质': 'zhì', '量': 'liàng', '数': 'shù',
      '度': 'dù', '量': 'liàng', '衡': 'héng', '秤': 'chèng', '称': 'chēng', '号': 'hào', '名': 'míng', '姓': 'xìng',
      '名': 'míng', '字': 'zì', '号': 'hào', '称': 'chēng', '呼': 'hū', '叫': 'jiào', '喊': 'hǎn', '呼': 'hū',
      '唱': 'chàng', '歌': 'gē', '吟': 'yín', '诵': 'sòng', '读': 'dú', '写': 'xiě', '画': 'huà', '描': 'miáo',
      '绘': 'huì', '塑': 'sù', '雕': 'diāo', '刻': 'kè', '印': 'yìn', '刷': 'shuā', '涂': 'tú', '染': 'rǎn',
      '颜': 'yán', '色': 'sè', '彩': 'cǎi', '绘': 'huì', '画': 'huà', '图': 'tú', '表': 'biǎo', '格': 'gé',
      '样': 'yàng', '式': 'shì', '型': 'xíng', '状': 'zhuàng', '形': 'xíng', '态': 'tài', '貌': 'mào', '相': 'xiàng',
      '样': 'yàng', '子': 'zi', '样': 'yàng', '儿': 'ér', '们': 'men', '等': 'děng', '类': 'lè', '种': 'zhǒng',
      '各': 'gè', '样': 'yàng', '式': 'shì', '样': 'yàng', '类': 'lè', '别': 'bié', '异': 'yì', '差': 'chā',
      '不': 'bù', '同': 'tóng', '相': 'xiāng', '似': 'sì', '像': 'xiàng', '如': 'rú', '若': 'ruò', '比': 'bǐ',
      '较': 'jiào', '胜': 'shèng', '优': 'yōu', '劣': 'liè', '强': 'qiáng', '弱': 'ruò', '刚': 'gāng', '柔': 'róu',
      '硬': 'yìng', '软': 'ruǎn', '粗': 'cū', '细': 'xì', '大': 'dà', '小': 'xiǎo', '长': 'cháng', '短': 'duǎn',
      '高': 'gāo', '低': 'dī', '深': 'shēn', '浅': 'qiǎn', '厚': 'hòu', '薄': 'báo', '宽': 'kuān', '窄': 'zhǎi',
      '肥': 'féi', '瘦': 'shòu', '胖': 'pàng', '瘦': 'shòu', '轻': 'qīng', '重': 'zhòng', '快': 'kuài', '慢': 'màn',
      '早': 'zǎo', '晚': 'wǎn', '快': 'kuài', '慢': 'màn', '急': 'jí', '缓': 'huǎn', '迟': 'chí', '速': 'sù',
      '先': 'xiān', '后': 'hòu', '前': 'qián', '后': 'hòu', '左': 'zuǒ', '右': 'yòu', '上': 'shàng', '下': 'xià',
      '内': 'nèi', '外': 'wài', '里': 'lǐ', '外': 'wài', '中': 'zhōng', '心': 'xīn', '中': 'zhōng', '意': 'yì',
      '思': 'sī', '想': 'xiǎng', '念': 'niàn', '记': 'jì', '忘': 'wàng', '忆': 'yì', '回': 'huí', '忆': 'yì',
      '想': 'xiǎng', '念': 'niàn', '思': 'sī', '考': 'kǎo', '虑': 'lǜ', '谋': 'móu', '划': 'huà', '计': 'jì',
      '算': 'suàn', '计': 'jì', '划': 'huà', '谋': 'móu', '划': 'huà', '策': 'cè', '略': 'lüè', '方': 'fāng', '法': 'fǎ',
      '办': 'bàn', '处': 'chǔ', '理': 'lǐ', '管': 'guǎn', '掌': 'zhǎng', '握': 'wò', '持': 'chí', '拿': 'ná',
      '抓': 'zhuā', '捉': 'zhuō', '逮': 'dài', '捕': 'bǔ', '获': 'huò', '得': 'dé', '取': 'qǔ', '要': 'yào',
      '给': 'gěi', '与': 'yǔ', '予': 'yǔ', '授': 'shòu', '付': 'fù', '交': 'jiāo', '换': 'huàn', '易': 'yì',
      '买': 'mǎi', '卖': 'mài', '购': 'gòu', '销': 'xiāo', '售': 'shòu', '换': 'huàn', '借': 'jiè', '租': 'zū',
      '借': 'jiè', '贷': 'dài', '租': 'zū', '赁': 'lìn', '雇': 'gù', '聘': 'pìn', '用': 'yòng', '使': 'shǐ',
      '使': 'shǐ', '用': 'yòng', '令': 'lìng', '让': 'ràng', '叫': 'jiào', '请': 'qǐng', '邀': 'yāo', '约': 'yuē',
      '邀': 'yāo', '请': 'qǐng', '约': 'yuē', '定': 'dìng', '立': 'lì', '定': 'dìng', '决': 'jué', '判': 'pàn',
      '断': 'duàn', '定': 'dìng', '决': 'jué', '判': 'pàn', '分': 'fēn', '析': 'xī', '解': 'jiě', '释': 'shì', '明': 'míng',
      '了': 'liǎo', '解': 'jiě', '决': 'jué', '断': 'duàn', '完': 'wán', '毕': 'bì', '结': 'jié', '束': 'shù', '终': 'zhōng',
      '始': 'shǐ', '初': 'chū', '开': 'kāi', '启': 'qǐ', '展': 'zhǎn', '放': 'fàng', '发': 'fā', '展': 'zhǎn',
      '展': 'zhǎn', '开': 'kāi', '张': 'zhāng', '展': 'zhǎn', '呈': 'chéng', '现': 'xiàn', '显': 'xiǎn', '露': 'lù',
      '显': 'xiǎn', '露': 'lù', '现': 'xiàn', '表': 'biǎo', '达': 'dá', '通': 'tōng', '传': 'chuán', '递': 'dì',
      '传': 'chuán', '递': 'dì', '送': 'sòng', '递': 'dì', '寄': 'jì', '邮': 'yóu', '汇': 'huì', '集': 'jí',
      '集': 'jí', '聚': 'jù', '合': 'hé', '会': 'huì', '遇': 'yù', '逢': 'féng', '碰': 'pèng', '遇': 'yù',
      '碰': 'pèng', '撞': 'zhuàng', '遇': 'yù', '逢': 'féng', '见': 'jiàn', '面': 'miàn', '对': 'duì', '向': 'xiàng',
      '朝': 'cháo', '向': 'xiàng', '往': 'wǎng', '去': 'qù', '至': 'zhì', '到': 'dào', '达': 'dá', '及': 'jí',
      '及': 'jí', '其': 'qí', '他': 'tā', '它': 'tā', '她': 'tā', '们': 'men', '等': 'děng',
      '等': 'děng', '等': 'děng', '等': 'děng', '类': 'lè', '似': 'sì', '像': 'xiàng', '如': 'rú', '同': 'tóng',
      '与': 'yǔ', '和': 'hé', '及': 'jí', '以': 'yǐ', '而': 'ér', '且': 'qiě', '并': 'bì', '又': 'yòu',
      '也': 'yě', '亦': 'yì', '还': 'hái', '也': 'yě', '再': 'zài', '又': 'yòu', '也': 'yě', '也': 'yě',

      // 常见姓氏（约100个）
      '赵': 'zhào', '钱': 'qián', '孙': 'sūn', '李': 'lǐ', '周': 'zhōu', '吴': 'wú', '郑': 'zhèng', '王': 'wáng',
      '冯': 'féng', '陈': 'chén', '褚': 'chǔ', '卫': 'wèi', '蒋': 'jiǎng', '沈': 'shěn', '韩': 'hán', '杨': 'yáng',
      '朱': 'zhū', '秦': 'qín', '尤': 'yóu', '许': 'xǔ', '何': 'hé', '吕': 'lǚ', '施': 'shī', '张': 'zhāng',
      '孔': 'kǒng', '曹': 'cáo', '严': 'yán', '华': 'huà', '金': 'jīn', '魏': 'wèi', '陶': 'táo', '姜': 'jiāng',
      '戚': 'qī', '谢': 'xiè', '邹': 'zōu', '喻': 'yù', '柏': 'bǎi', '水': 'shuǐ', '窦': 'dòu', '章': 'zhāng',
      '云': 'yún', '苏': 'sū', '潘': 'pān', '葛': 'gé', '奚': 'xī', '范': 'fàn', '彭': 'péng', '郎': 'láng',
      '鲁': 'lǔ', '韦': 'wéi', '昌': 'chāng', '马': 'mǎ', '苗': 'miáo', '凤': 'fèng', '花': 'huā', '方': 'fāng',
      '俞': 'yú', '任': 'rèn', '袁': 'yuán', '柳': 'liǔ', '酆': 'fēng', '鲍': 'bào', '史': 'shǐ', '唐': 'táng',
      '费': 'fèi', '廉': 'lián', '岑': 'cén', '薛': 'xuē', '雷': 'léi', '贺': 'hè', '倪': 'ní', '汤': 'tāng',
      '滕': 'téng', '殷': 'yīn', '罗': 'luó', '毕': 'bì', '郝': 'hǎo', '邬': 'wū', '安': 'ān', '常': 'cháng',
      '乐': 'lè', '于': 'yú', '时': 'shí', '傅': 'fù', '皮': 'pí', '卞': 'biàn', '齐': 'qí', '康': 'kāng',
      '伍': 'wǔ', '余': 'yú', '元': 'yuán', '卜': 'bǔ', '顾': 'gù', '孟': 'mèng', '平': 'píng', '黄': 'huáng',
      '和': 'hé', '穆': 'mù', '萧': 'xiāo', '尹': 'yǐn', '姚': 'yáo', '邵': 'shào', '湛': 'zhàn', '汪': 'wāng',
      '祁': 'qí', '毛': 'máo', '禹': 'yǔ', '狄': 'dí', '米': 'mǐ', '贝': 'bèi', '明': 'míng', '臧': 'zāng',
      '计': 'jì', '伏': 'fú', '成': 'chéng', '戴': 'dài', '谈': 'tán', '宋': 'sòng', '茅': 'máo', '庞': 'páng',
      '熊': 'xióng', '纪': 'jì', '舒': 'shū', '屈': 'qū', '项': 'xiàng', '祝': 'zhù', '董': 'dǒng', '梁': 'liáng',
      '杜': 'dù', '阮': 'ruǎn', '蓝': 'lán', '闵': 'mǐn', '席': 'xí', '季': 'jì', '麻': 'má', '强': 'qiáng',
      '贾': 'jiǎ', '路': 'lù', '娄': 'lóu', '危': 'wēi', '江': 'jiāng', '童': 'tóng', '颜': 'yán', '郭': 'guō',
      '梅': 'méi', '盛': 'shèng', '林': 'lín', '刁': 'diāo', '钟': 'zhōng', '徐': 'xú', '邱': 'qiū', '骆': 'luò',
      '高': 'gāo', '夏': 'xià', '蔡': 'cài', '田': 'tián', '樊': 'fán', '胡': 'hú', '凌': 'líng', '霍': 'huò',
      '虞': 'yú', '万': 'wàn', '支': 'zhī', '柯': 'kē', '昝': 'zǎn', '管': 'guǎn', '卢': 'lú', '莫': 'mò',
      '经': 'jīng', '房': 'fáng', '裘': 'qiú', '缪': 'miào', '干': 'gān', '解': 'xiè', '应': 'yīng', '宗': 'zōng',
      '丁': 'dīng', '宣': 'xuān', '贲': 'bēn', '邓': 'dèng', '郁': 'yù', '单': 'shàn', '杭': 'háng', '洪': 'hóng',
      '包': 'bāo', '诸': 'zhū', '左': 'zuǒ', '石': 'shí', '崔': 'cuī', '吉': 'jí', '钮': 'niǔ', '龚': 'gōng',
      '程': 'chéng', '嵇': 'jī', '邢': 'xíng', '滑': 'huá', '裴': 'péi', '陆': 'lù', '荣': 'róng', '翁': 'wēng',
      '荀': 'xún', '羊': 'yáng', '於': 'yú', '惠': 'huì', '甄': 'zhēn', '麴': 'qū', '家': 'jiā', '封': 'fēng',
      '芮': 'ruì', '羿': 'yì', '储': 'chǔ', '靳': 'jìn', '汲': 'jí', '邴': 'bǐng', '糜': 'mí', '松': 'sōng',
      '井': 'jǐng', '段': 'duàn', '富': 'fù', '巫': 'wū', '乌': 'wū', '焦': 'jiāo', '巴': 'bā', '弓': 'gōng',
      '牧': 'mù', '隗': 'wěi', '山': 'shān', '谷': 'gǔ', '车': 'chē', '侯': 'hóu', '宓': 'mì', '蓬': 'péng',
      '全': 'quán', '郗': 'xī', '班': 'bān', '仰': 'yǎng', '秋': 'qiū', '仲': 'zhòng', '伊': 'yī', '宫': 'gōng',
      '宁': 'níng', '仇': 'qiú', '栾': 'luán', '暴': 'bào', '甘': 'gān', '钭': 'dǒu', '厉': 'lì', '戎': 'róng',
      '祖': 'zǔ', '武': 'wǔ', '符': 'fú', '刘': 'liú', '景': 'jǐng', '詹': 'zhān', '束': 'shù', '龙': 'lóng',
      '叶': 'yè', '幸': 'xìng', '司': 'sī', '韶': 'sháo', '郜': 'gào', '黎': 'lí', '蓟': 'jì', '薄': 'bó',
      '印': 'yìn', '宿': 'sù', '白': 'bái', '怀': 'huái', '蒲': 'pú', '邰': 'tái', '从': 'cóng', '鄂': 'è',
      '咸': 'xián', '籍': 'jí', '赖': 'lài', '卓': 'zhuó', '蔺': 'lìn', '屠': 'tú', '蒙': 'méng', '池': 'chí',
      '乔': 'qiáo', '阴': 'yīn', '鬱': 'yù', '胥': 'xū', '能': 'néng', '苍': 'cāng', '双': 'shuāng', '闻': 'wén',
      '莘': 'xīn', '党': 'dǎng', '翟': 'zhái', '谭': 'tán', '贡': 'gòng', '劳': 'láo', '逄': 'páng', '姬': 'jī',
      '申': 'shēn', '扶': 'fú', '堵': 'dǔ', '冉': 'rǎn', '宰': 'zǎi', '郦': 'lì', '雍': 'yōng', '却': 'què',
      '璩': 'qú', '桑': 'sāng', '桂': 'guì', '濮': 'pú', '牛': 'niú', '寿': 'shòu', '通': 'tōng', '边': 'biān',
      '扈': 'hù', '燕': 'yàn', '冀': 'jì', '郏': 'jiá', '浦': 'pǔ', '尚': 'shàng', '农': 'nóng', '温': 'wēn',
      '别': 'bié', '庄': 'zhuāng', '晏': 'yàn', '柴': 'chái', '瞿': 'qú', '阎': 'yán', '充': 'chōng', '慕': 'mù',
      '连': 'lián', '茹': 'rú', '习': 'xí', '宦': 'huàn', '艾': 'ài', '鱼': 'yú', '容': 'róng', '向': 'xiàng',
      '古': 'gǔ', '易': 'yì', '慎': 'shèn', '戈': 'gē', '廖': 'liào', '庾': 'yǔ', '终': 'zhōng', '暨': 'jì',
      '居': 'jū', '衡': 'héng', '步': 'bù', '都': 'dū', '耿': 'gěng', '满': 'mǎn', '弘': 'hóng', '匡': 'kuāng',
      '国': 'guó', '文': 'wén', '寇': 'kòu', '广': 'guǎng', '禄': 'lù', '阙': 'què', '东': 'dōng', '欧': 'ōu',
      '殳': 'shū', '沃': 'wò', '利': 'lì', '蔚': 'wèi', '越': 'yuè', '夔': 'kuí', '隆': 'lóng', '师': 'shī',
      '巩': 'gǒng', '厍': 'shè', '聂': 'niè', '晁': 'cháo', '勾': 'gōu', '敖': 'áo', '融': 'róng', '冷': 'lěng',
      '訾': 'zī', '辛': 'xīn', '阚': 'kàn', '那': 'nà', '简': 'jiǎn', '饶': 'ráo', '空': 'kōng', '曾': 'zēng',
      '毋': 'wú', '沙': 'shā', '乜': 'niè', '养': 'yǎng', '鞠': 'jū', '须': 'xū', '丰': 'fēng', '巢': 'cháo',
      '关': 'guān', '蒯': 'kuǎi', '相': 'xiāng', '查': 'zhā', '后': 'hòu', '荆': 'jīng', '红': 'hóng', '游': 'yóu',
      '竺': 'zhú', '权': 'quán', '逮': 'dǎi', '盖': 'gài', '益': 'yì', '桓': 'huán', '公': 'gōng', '万': 'wàn',
      '俟': 'sī', '司': 'sī', '马': 'mǎ', '上': 'shàng', '官': 'guān', '欧阳': 'ōu yáng', '夏侯': 'xià hóu',
      '诸葛': 'zhū gě', '闻人': 'wén rén', '东方': 'dōng fāng', '赫连': 'hè lián', '皇甫': 'huáng fǔ',
      '尉迟': 'wèi chí', '公羊': 'gōng yáng', '澹台': 'tán tái', '公冶': 'gōng yě', '宗政': 'zōng zhèng',
      '濮阳': 'pú yáng', '淳于': 'chún yú', '单于': 'chán yú', '太叔': 'tài shū', '申屠': 'shēn tú',
      '公孙': 'gōng sūn', '仲孙': 'zhòng sūn', '轩辕': 'xuān yuán', '令狐': 'líng hú', '钟离': 'zhōng lí',
      '宇文': 'yǔ wén', '长孙': 'zhǎng sūn', '慕容': 'mù róng', '鲜于': 'xiān yú', '闾丘': 'lǘ qiū',
      '司徒': 'sī tú', '司空': 'sī kōng', '亓官': 'qí guān', '司寇': 'sī kòu', '仉': 'zhàng', '督': 'dū',
      '子车': 'zǐ chē', '颛孙': 'zhuān sūn', '端木': 'duān mù', '巫马': 'wū mǎ', '公西': 'gōng xī',
      '漆雕': 'qī diāo', '乐正': 'yuè zhèng', '壤驷': 'rǎng sì', '公良': 'gōng liáng', '拓拔': 'tuò bá',
      '夹谷': 'jiā gǔ', '宰父': 'zǎi fù', '谷梁': 'gǔ liáng', '晋': 'jìn', '楚': 'chǔ', '闫': 'yán', '法': 'fǎ',
      '汝': 'rǔ', '鄢': 'yān', '涂': 'tú', '钦': 'qīn', '段干': 'duàn gān', '百里': 'bǎi lǐ',
      '东郭': 'dōng guō', '南门': 'nán mén', '呼延': 'hū yán', '归': 'guī', '海': 'hǎi', '羊舌': 'yáng shé',
      '微生': 'wēi shēng', '岳': 'yuè', '帅': 'shuài', '缑': 'gōu', '亢': 'kàng', '况': 'kuàng', '后': 'hòu',
      '有': 'yǒu', '琴': 'qín', '梁丘': 'liáng qiū', '左丘': 'zuǒ qiū', '东门': 'dōng mén', '西门': 'xī mén',
      '商': 'shāng', '牟': 'móu', '佘': 'shé', '佴': 'nài', '伯': 'bó', '赏': 'shǎng', '南宫': 'nán gōng',
      '墨': 'mò', '哈': 'hā', '谯': 'qiáo', '笪': 'dá', '年': 'nián', '爱': 'ài', '阳': 'yáng', '佟': 'tóng',
      '第五': 'dì wǔ', '言': 'yán', '福': 'fú', '百': 'bǎi', '家': 'jiā', '姓': 'xìng', '终': 'zhōng',

      // 更多常用汉字（约2000个）
      '帮': 'bāng', '办': 'bàn', '半': 'bàn', '板': 'bǎn', '版': 'bǎn', '扮': 'bàn', '伴': 'bàn', '瓣': 'bàn',
      '绑': 'bǎng', '磅': 'bàng', '榜': 'bǎng', '膀': 'bǎng', '傍': 'bàng', '棒': 'bàng', '磅': 'bàng', '包': 'bāo',
      '胞': 'bāo', '褒': 'bāo', '剥': 'bō', '薄': 'bó', '宝': 'bǎo', '保': 'bǎo', '堡': 'bǎo', '饱': 'bǎo',
      '报': 'bào', '抱': 'bào', '赴': 'fù', '副': 'fù', '傅': 'fù', '富': 'fù', '赋': 'fù', '傅': 'fù',
      '父': 'fù', '腹': 'fù', '覆': 'fù', '负': 'fù', '妇': 'fù', '附': 'fù', '该': 'gāi', '改': 'gǎi',
      '概': 'gài', '钙': 'gài', '盖': 'gài', '溉': 'gài', '干': 'gān', '甘': 'gān', '杆': 'gān', '柑': 'gān',
      '竿': 'gān', '肝': 'gān', '赶': 'gǎn', '感': 'gǎn', '敢': 'gǎn', '赣': 'gàn', '刚': 'gāng', '钢': 'gāng',
      '缸': 'gāng', '肛': 'gāng', '纲': 'gāng', '岗': 'gǎng', '港': 'gǎng', '杠': 'gàng', '篙': 'gāo', '皋': 'gāo',
      '高': 'gāo', '膏': 'gāo', '羔': 'gāo', '糕': 'gāo', '搞': 'gǎo', '镐': 'gǎo', '稿': 'gǎo', '告': 'gào',
      '哥': 'gē', '歌': 'gē', '搁': 'gē', '戈': 'gē', '鸽': 'gē', '疙': 'gē', '割': 'gē', '革': 'gé',
      '葛': 'gé', '格': 'gé', '蛤': 'gé', '阁': 'gé', '隔': 'gé', '铬': 'gé', '个': 'gè', '各': 'gè',
      '给': 'gěi', '根': 'gēn', '跟': 'gēn', '耕': 'gēng', '更': 'gēng', '庚': 'gēng', '羹': 'gēng', '埂': 'gěng',
      '耿': 'gěng', '梗': 'gěng', '工': 'gōng', '攻': 'gōng', '功': 'gōng', '恭': 'gōng', '龚': 'gōng', '供': 'gōng',
      '躬': 'gōng', '公': 'gōng', '宫': 'gōng', '弓': 'gōng', '巩': 'gǒng', '汞': 'gǒng', '拱': 'gǒng', '共': 'gòng',
      '贡': 'gòng', '钩': 'gōu', '勾': 'gōu', '沟': 'gōu', '苟': 'gǒu', '狗': 'gǒu', '垢': 'gòu', '构': 'gòu',
      '购': 'gòu', '够': 'gòu', '辜': 'gū', '菇': 'gū', '咕': 'gū', '箍': 'gū', '估': 'gū', '孤': 'gū',
      '姑': 'gū', '鼓': 'gǔ', '古': 'gǔ', '蛊': 'gǔ', '骨': 'gǔ', '谷': 'gǔ', '股': 'gǔ', '故': 'gù',
      '顾': 'gù', '固': 'gù', '雇': 'gù', '刮': 'guā', '瓜': 'guā', '剐': 'guǎ', '寡': 'guǎ', '挂': 'guà',
      '褂': 'guà', '乖': 'guāi', '拐': 'guǎi', '怪': 'guài', '棺': 'guān', '官': 'guān', '冠': 'guān', '观': 'guān',
      '管': 'guǎn', '馆': 'guǎn', '罐': 'guàn', '惯': 'guàn', '灌': 'guàn', '贯': 'guàn', '光': 'guāng', '广': 'guǎng',
      '逛': 'guàng', '瑰': 'guī', '圭': 'guī', '规': 'guī', '归': 'guī', '龟': 'guī', '闺': 'guī', '轨': 'guǐ',
      '鬼': 'guǐ', '诡': 'guǐ', '癸': 'guǐ', '桂': 'guì', '柜': 'guì', '跪': 'guì', '贵': 'guì', '刽': 'guì',
      '辊': 'gǔn', '棍': 'gùn', '锅': 'guō', '郭': 'guō', '国': 'guó', '果': 'guǒ', '裹': 'guǒ', '过': 'guò',
      '骸': 'hái', '孩': 'hái', '海': 'hǎi', '亥': 'hài', '害': 'hài', '骇': 'hài', '酣': 'hān', '憨': 'hān',
      '邯': 'hán', '韩': 'hán', '含': 'hán', '涵': 'hán', '寒': 'hán', '函': 'hán', '喊': 'hǎn', '罕': 'hǎn',
      '翰': 'hàn', '撼': 'hàn', '捍': 'hàn', '旱': 'hàn', '憾': 'hàn', '悍': 'hàn', '焊': 'hàn', '汗': 'hàn',
      '汉': 'hàn', '夯': 'hāng', '杭': 'háng', '航': 'háng', '壕': 'háo', '嚎': 'háo', '豪': 'háo', '毫': 'háo',
      '郝': 'hǎo', '好': 'hǎo', '耗': 'hào', '号': 'hào', '浩': 'hào', '呵': 'hē', '喝': 'hē', '荷': 'hé',
      '核': 'hé', '禾': 'hé', '和': 'hé', '何': 'hé', '合': 'hé', '盒': 'hé', '貉': 'hé', '阂': 'hé',
      '河': 'hé', '涸': 'hé', '赫': 'hè', '褐': 'hè', '鹤': 'hè', '贺': 'hè', '嘿': 'hēi', '黑': 'hēi',
      '痕': 'hén', '很': 'hěn', '狠': 'hěn', '恨': 'hèn', '哼': 'hēng', '亨': 'hēng', '横': 'héng', '衡': 'héng',
      '恒': 'héng', '轰': 'hōng', '哄': 'hōng', '烘': 'hōng', '虹': 'hóng', '鸿': 'hóng', '洪': 'hóng', '宏': 'hóng',
      '弘': 'hóng', '红': 'hóng', '喉': 'hóu', '侯': 'hóu', '猴': 'hóu', '吼': 'hǒu', '厚': 'hòu', '候': 'hòu',
      '后': 'hòu', '呼': 'hū', '乎': 'hū', '忽': 'hū', '瑚': 'hú', '壶': 'hú', '葫': 'hú', '胡': 'hú',
      '蝴': 'hú', '狐': 'hú', '糊': 'hú', '湖': 'hú', '弧': 'hú', '虎': 'hǔ', '唬': 'hǔ', '护': 'hù',
      '互': 'hù', '沪': 'hù', '户': 'hù', '花': 'huā', '哗': 'huā', '华': 'huá', '猾': 'huá', '滑': 'huá',
      '画': 'huà', '划': 'huà', '化': 'huà', '话': 'huà', '槐': 'huái', '徊': 'huái', '怀': 'huái', '淮': 'huái',
      '坏': 'huài', '欢': 'huān', '环': 'huán', '桓': 'huán', '还': 'huán', '缓': 'huǎn', '换': 'huàn', '患': 'huàn',
      '唤': 'huàn', '痪': 'huàn', '豢': 'huàn', '焕': 'huàn', '涣': 'huàn', '幻': 'huàn', '荒': 'huāng', '慌': 'huāng',
      '黄': 'huáng', '磺': 'huáng', '簧': 'huáng', '皇': 'huáng', '凰': 'huáng', '惶': 'huáng', '煌': 'huáng', '晃': 'huàng',
      '幌': 'huǎng', '恍': 'huǎng', '谎': 'huǎng', '灰': 'huī', '挥': 'huī', '辉': 'huī', '徽': 'huī', '恢': 'huī',
      '蛔': 'huí', '回': 'huí', '毁': 'huǐ', '悔': 'huǐ', '慧': 'huì', '卉': 'huì', '惠': 'huì', '晦': 'huì',
      '贿': 'huì', '秽': 'huì', '会': 'huì', '烩': 'huì', '汇': 'huì', '讳': 'huì', '诲': 'huì', '绘': 'huì',
      '荤': 'hūn', '昏': 'hūn', '婚': 'hūn', '魂': 'hún', '浑': 'hún', '混': 'hùn', '豁': 'huò', '活': 'huó',
      '伙': 'huǒ', '火': 'huǒ', '获': 'huò', '或': 'huò', '惑': 'huò', '霍': 'huò', '货': 'huò', '祸': 'huò',
      '击': 'jī', '圾': 'jī', '基': 'jī', '机': 'jī', '畸': 'jī', '稽': 'jī', '积': 'jī', '箕': 'jī',
      '饥': 'jī', '肌': 'jī', '迹': 'jī', '激': 'jī', '讥': 'jī', '鸡': 'jī', '姬': 'jī', '绩': 'jī',
      '缉': 'jī', '吉': 'jí', '极': 'jí', '棘': 'jí', '辑': 'jí', '籍': 'jí', '集': 'jí', '及': 'jí',
      '急': 'jí', '疾': 'jí', '汲': 'jí', '即': 'jí', '嫉': 'jí', '级': 'jí', '挤': 'jǐ', '几': 'jǐ',
      '脊': 'jǐ', '己': 'jǐ', '蓟': 'jì', '技': 'jì', '冀': 'jì', '季': 'jì', '伎': 'jì', '祭': 'jì',
      '剂': 'jì', '悸': 'jì', '济': 'jì', '寄': 'jì', '寂': 'jì', '计': 'jì', '记': 'jì', '既': 'jì',
      '忌': 'jì', '际': 'jì', '妓': 'jì', '继': 'jì', '纪': 'jì', '嘉': 'jiā', '枷': 'jiā', '夹': 'jiā',
      '佳': 'jiā', '家': 'jiā', '加': 'jiā', '荚': 'jiá', '颊': 'jiá', '嘉': 'jiā', '贾': 'jiǎ', '甲': 'jiǎ',
      '钾': 'jiǎ', '假': 'jiǎ', '稼': 'jià', '价': 'jià', '架': 'jià', '嫁': 'jià', '歼': 'jiān', '监': 'jiān',
      '坚': 'jiān', '尖': 'jiān', '笺': 'jiān', '间': 'jiān', '煎': 'jiān', '兼': 'jiān', '肩': 'jiān', '艰': 'jiān',
      '奸': 'jiān', '缄': 'jiān', '茧': 'jiǎn', '柬': 'jiǎn', '碱': 'jiǎn', '拣': 'jiǎn', '捡': 'jiǎn', '简': 'jiǎn',
      '俭': 'jiǎn', '剪': 'jiǎn', '减': 'jiǎn', '荐': 'jiàn', '槛': 'jiàn', '鉴': 'jiàn', '践': 'jiàn', '贱': 'jiàn',
      '见': 'jiàn', '键': 'jiàn', '箭': 'jiàn', '件': 'jiàn', '健': 'jiàn', '舰': 'jiàn', '剑': 'jiàn', '饯': 'jiàn',
      '渐': 'jiàn', '溅': 'jiàn', '涧': 'jiàn', '建': 'jiàn', '僵': 'jiāng', '姜': 'jiāng', '将': 'jiāng', '浆': 'jiāng',
      '江': 'jiāng', '疆': 'jiāng', '蒋': 'jiǎng', '桨': 'jiǎng', '奖': 'jiǎng', '讲': 'jiǎng', '匠': 'jiàng', '酱': 'jiàng',
      '降': 'jiàng', '蕉': 'jiāo', '椒': 'jiāo', '礁': 'jiāo', '焦': 'jiāo', '胶': 'jiāo', '交': 'jiāo', '郊': 'jiāo',
      '浇': 'jiāo', '骄': 'jiāo', '娇': 'jiāo', '嚼': 'jiáo', '搅': 'jiǎo', '铰': 'jiǎo', '矫': 'jiǎo', '侥': 'jiǎo',
      '脚': 'jiǎo', '狡': 'jiǎo', '角': 'jiǎo', '饺': 'jiǎo', '绞': 'jiǎo', '剿': 'jiǎo', '教': 'jiào', '酵': 'jiào',
      '轿': 'jiào', '较': 'jiào', '叫': 'jiào', '窖': 'jiào', '揭': 'jiē', '接': 'jiē', '皆': 'jiē', '秸': 'jiē',
      '街': 'jiē', '阶': 'jiē', '截': 'jié', '劫': 'jié', '节': 'jié', '桔': 'jié', '杰': 'jié', '捷': 'jié',
      '睫': 'jié', '竭': 'jié', '洁': 'jié', '结': 'jié', '解': 'jiě', '姐': 'jiě', '戒': 'jiè', '藉': 'jiè',
      '芥': 'jiè', '界': 'jiè', '借': 'jiè', '介': 'jiè', '疥': 'jiè', '诫': 'jiè', '届': 'jiè', '巾': 'jīn',
      '筋': 'jīn', '斤': 'jīn', '金': 'jīn', '今': 'jīn', '津': 'jīn', '襟': 'jīn', '紧': 'jǐn', '锦': 'jǐn',
      '仅': 'jǐn', '谨': 'jǐn', '进': 'jìn', '靳': 'jìn', '晋': 'jìn', '禁': 'jìn', '近': 'jìn', '烬': 'jìn',
      '浸': 'jìn', '尽': 'jìn', '劲': 'jìn', '荆': 'jīng', '兢': 'jīng', '茎': 'jīng', '睛': 'jīng', '晶': 'jīng',
      '鲸': 'jīng', '京': 'jīng', '惊': 'jīng', '精': 'jīng', '粳': 'jīng', '经': 'jīng', '井': 'jǐng', '警': 'jǐng',
      '景': 'jǐng', '颈': 'jǐng', '静': 'jìng', '境': 'jìng', '敬': 'jìng', '镜': 'jìng', '径': 'jìng', '痉': 'jìng',
      '靖': 'jìng', '竟': 'jìng', '竞': 'jìng', '净': 'jìng', '炯': 'jiǒng', '窘': 'jiǒng', '究': 'jiū', '纠': 'jiū',
      '揪': 'jiū', '九': 'jiǔ', '久': 'jiǔ', '灸': 'jiǔ', '九': 'jiǔ', '酒': 'jiǔ', '厩': 'jiù', '救': 'jiù',
      '旧': 'jiù', '臼': 'jiù', '舅': 'jiù', '咎': 'jiù', '就': 'jiù', '疚': 'jiù', '鞠': 'jū', '拘': 'jū',
      '狙': 'jū', '疽': 'jū', '居': 'jū', '驹': 'jū', '菊': 'jú', '局': 'jú', '咀': 'jǔ', '矩': 'jǔ',
      '举': 'jǔ', '沮': 'jǔ', '聚': 'jù', '拒': 'jù', '据': 'jù', '巨': 'jù', '具': 'jù', '距': 'jù',
      '踞': 'jù', '锯': 'jù', '俱': 'jù', '句': 'jù', '惧': 'jù', '炬': 'jù', '剧': 'jù', '捐': 'juān',
      '鹃': 'juān', '娟': 'juān', '倦': 'juàn', '眷': 'juàn', '卷': 'juàn', '绢': 'juàn', '撅': 'juē', '抉': 'jué',
      '掘': 'jué', '倔': 'jué', '爵': 'jué', '觉': 'jué', '决': 'jué', '诀': 'jué', '绝': 'jué', '均': 'jūn',
      '菌': 'jūn', '钧': 'jūn', '军': 'jūn', '君': 'jūn', '峻': 'jùn', '俊': 'jùn', '竣': 'jùn', '浚': 'jùn',
      '骏': 'jùn', '喀': 'kā', '咖': 'kā', '卡': 'kǎ', '咯': 'kā', '开': 'kāi', '揩': 'kāi', '楷': 'kǎi',
      '凯': 'kǎi', '慨': 'kǎi', '刊': 'kān', '勘': 'kān', '堪': 'kān', '砍': 'kǎn', '看': 'kàn', '康': 'kāng',
      '慷': 'kāng', '糠': 'kāng', '扛': 'káng', '抗': 'kàng', '亢': 'kàng', '炕': 'kàng', '考': 'kǎo', '拷': 'kǎo',
      '烤': 'kǎo', '靠': 'kào', '坷': 'kē', '苛': 'kē', '柯': 'kē', '棵': 'kē', '磕': 'kē', '颗': 'kē',
      '科': 'kē', '壳': 'ké', '咳': 'ké', '可': 'kě', '渴': 'kě', '克': 'kè', '刻': 'kè', '客': 'kè',
      '课': 'kè', '肯': 'kěn', '啃': 'kěn', '垦': 'kěn', '恳': 'kěn', '坑': 'kēng', '吭': 'kēng', '空': 'kōng',
      '恐': 'kǒng', '孔': 'kǒng', '控': 'kòng', '抠': 'kōu', '口': 'kǒu', '扣': 'kòu', '寇': 'kòu', '枯': 'kū',
      '哭': 'kū', '窟': 'kū', '骷': 'kū', '苦': 'kǔ', '酷': 'kù', '库': 'kù', '裤': 'kù', '夸': 'kuā',
      '垮': 'kuǎ', '挎': 'kuà', '跨': 'kuà', '胯': 'kuà', '块': 'kuài', '筷': 'kuài', '侩': 'kuài', '快': 'kuài',
      '宽': 'kuān', '款': 'kuǎn', '匡': 'kuāng', '筐': 'kuāng', '狂': 'kuáng', '框': 'kuàng', '眶': 'kuàng', '矿': 'kuàng',
      '旷': 'kuàng', '况': 'kuàng', '亏': 'kuī', '盔': 'kuī', '岿': 'kuī', '窥': 'kuī', '葵': 'kuí', '奎': 'kuí',
      '魁': 'kuí', '馈': 'kuì',

      // 继续添加更多常用汉字以达到4000个目标
      '溃': 'kuì', '坤': 'kūn', '昆': 'kūn', '捆': 'kǔn', '困': 'kùn', '括': 'kuò', '扩': 'kuò', '廓': 'kuò',
      '拉': 'lā', '垃': 'lā', '拉': 'lā', '啦': 'lā', '腊': 'là', '蜡': 'là', '辣': 'là', '啦': 'la',
      '来': 'lái', '赖': 'lài', '兰': 'lán', '岚': 'lán', '拦': 'lán', '篮': 'lán', '阑': 'lán', '蓝': 'lán',
      '澜': 'lán', '谰': 'lán', '览': 'lǎn', '揽': 'lǎn', '缆': 'lǎn', '榄': 'lǎn', '烂': 'làn', '滥': 'làn',
      '狼': 'láng', '廊': 'láng', '郎': 'láng', '朗': 'lǎng', '浪': 'làng', '捞': 'lāo', '劳': 'láo', '牢': 'láo',
      '老': 'lǎo', '姥': 'lǎo', '酪': 'lào', '烙': 'lào', '涝': 'lào', '乐': 'lè', '雷': 'léi', '镭': 'léi',
      '磊': 'lěi', '蕾': 'lěi', '儡': 'lěi', '肋': 'lèi', '泪': 'lèi', '类': 'lèi', '累': 'lèi', '棱': 'léng',
      '楞': 'léng', '冷': 'lěng', '愣': 'lèng', '厘': 'lí', '梨': 'lí', '狸': 'lí', '离': 'lí', '漓': 'lí',
      '理': 'lǐ', '李': 'lǐ', '里': 'lǐ', '鲤': 'lǐ', '礼': 'lǐ', '莉': 'lì', '荔': 'lì', '吏': 'lì',
      '栗': 'lì', '丽': 'lì', '励': 'lì', '砾': 'lì', '历': 'lì', '利': 'lì', '俚': 'lǐ', '例': 'lì',
      '俐': 'lì', '痢': 'lì', '立': 'lì', '粒': 'lì', '沥': 'lì', '隶': 'lì', '力': 'lì', '璃': 'lí',
      '哩': 'li', '俩': 'liǎ', '联': 'lián', '莲': 'lián', '连': 'lián', '镰': 'lián', '怜': 'lián', '涟': 'lián',
      '帘': 'lián', '敛': 'liǎn', '脸': 'liǎn', '链': 'liàn', '恋': 'liàn', '练': 'liàn', '炼': 'liàn', '粮': 'liáng',
      '凉': 'liáng', '梁': 'liáng', '粱': 'liáng', '良': 'liáng', '两': 'liǎng', '辆': 'liàng', '量': 'liàng', '亮': 'liàng',
      '谅': 'liàng', '晾': 'liàng', '疗': 'liáo', '聊': 'liáo', '僚': 'liáo', '寥': 'liáo', '撩': 'liáo', '潦': 'liáo',
      '了': 'liǎo', '燎': 'liáo', '蓼': 'liǎo', '钉': 'liào', '料': 'liào', '列': 'liè', '裂': 'liè', '烈': 'liè',
      '劣': 'liè', '猎': 'liè', '琳': 'lín', '林': 'lín', '淋': 'lín', '霖': 'lín', '临': 'lín', '邻': 'lín',
      '鳞': 'lín', '凛': 'lǐn', '赁': 'lìn', '吝': 'lìn', '拎': 'līn', '灵': 'líng', '凌': 'líng', '陵': 'líng',
      '菱': 'líng', '棱': 'léng', '铃': 'líng', '伶': 'líng', '翎': 'líng', '羚': 'líng', '零': 'líng', '龄': 'líng',
      '酃': 'líng', '岭': 'lǐng', '领': 'lǐng', '令': 'lìng', '另': 'lìng', '流': 'liú', '榴': 'liú', '硫': 'liú',
      '馏': 'liú', '留': 'liú', '刘': 'liú', '瘤': 'liú', '流': 'liú', '柳': 'liǔ', '六': 'liù', '咯': 'lo',
      '龙': 'lóng', '聋': 'lóng', '咙': 'lóng', '笼': 'lóng', '窿': 'lóng', '隆': 'lóng', '垄': 'lǒng', '拢': 'lǒng',
      '陇': 'lǒng', '楼': 'lóu', '娄': 'lóu', '搂': 'lōu', '篓': 'lǒu', '漏': 'lòu', '陋': 'lòu', '芦': 'lú',
      '卢': 'lú', '颅': 'lú', '庐': 'lú', '炉': 'lú', '掳': 'lǔ', '卤': 'lǔ', '虏': 'lǔ', '鲁': 'lǔ',
      '麓': 'lù', '露': 'lù', '路': 'lù', '赂': 'lù', '鹿': 'lù', '潞': 'lù', '禄': 'lù', '录': 'lù',
      '陆': 'lù', '戮': 'lù', '驾': 'jià', '驴': 'lǘ', '吕': 'lǚ', '铝': 'lǚ', '旅': 'lǚ', '屡': 'lǚ',
      '缕': 'lǚ', '履': 'lǚ', '律': 'lǜ', '虑': 'lǜ', '滤': 'lǜ', '绿': 'lǜ', '峦': 'luán', '孪': 'luán',
      '挛': 'luán', '卵': 'luǎn', '乱': 'luàn', '掠': 'lüè', '略': 'lüè', '抡': 'lūn', '轮': 'lún', '伦': 'lún',
      '仑': 'lún', '沦': 'lún', '纶': 'lún', '论': 'lùn', '萝': 'luó', '螺': 'luó', '罗': 'luó', '逻': 'luó',
      '锣': 'luó', '箩': 'luó', '骡': 'luó', '裸': 'luǒ', '洛': 'luò', '骆': 'luò', '络': 'luò', '落': 'luò',
      '妈': 'mā', '麻': 'má', '玛': 'mǎ', '码': 'mǎ', '蚂': 'mǎ', '马': 'mǎ', '骂': 'mà', '嘛': 'ma',
      '埋': 'mái', '买': 'mǎi', '麦': 'mài', '卖': 'mài', '迈': 'mài', '脉': 'mài', '瞒': 'mán', '馒': 'mán',
      '蛮': 'mán', '满': 'mǎn', '蔓': 'màn', '曼': 'màn', '慢': 'màn', '漫': 'màn', '谩': 'màn', '芒': 'máng',
      '茫': 'máng', '盲': 'máng', '氓': 'máng', '忙': 'máng', '莽': 'mǎng', '猫': 'māo', '茅': 'máo', '锚': 'máo',
      '毛': 'máo', '矛': 'máo', '铆': 'mǎo', '卯': 'mǎo', '茂': 'mào', '冒': 'mào', '帽': 'mào', '貌': 'mào',
      '么': 'me', '玫': 'méi', '枚': 'méi', '梅': 'méi', '酶': 'méi', '霉': 'méi', '煤': 'méi', '没': 'méi',
      '眉': 'méi', '媒': 'méi', '镁': 'méi', '美': 'měi', '昧': 'mèi', '寐': 'mèi', '妹': 'mèi', '媚': 'mèi',
      '闷': 'mèn', '门': 'mén', '们': 'men', '萌': 'méng', '蒙': 'méng', '檬': 'méng', '盟': 'méng', '锰': 'měng',
      '猛': 'měng', '梦': 'mèng', '孟': 'mèng', '眯': 'mī', '醚': 'mí', '靡': 'mí', '米': 'mǐ', '秘': 'mì',
      '觅': 'mì', '泌': 'mì', '蜜': 'mì', '密': 'mì', '幂': 'mì', '棉': 'mián', '眠': 'mián', '绵': 'mián',
      '免': 'miǎn', '勉': 'miǎn', '娩': 'miǎn', '缅': 'miǎn', '面': 'miàn', '苗': 'miáo', '描': 'miáo', '瞄': 'miáo',
      '藐': 'miǎo', '渺': 'miǎo', '缈': 'miǎo', '秒': 'miǎo', '渺': 'miǎo', '妙': 'miào', '庙': 'miào', '蔑': 'miè',
      '灭': 'miè', '蔑': 'miè', '民': 'mín', '抿': 'mǐn', '泯': 'mǐn', '敏': 'mǐn', '悯': 'mǐn', '闽': 'mǐn',
      '明': 'míng', '螟': 'míng', '鸣': 'míng', '铭': 'míng', '名': 'míng', '命': 'mìng', '谬': 'miù', '摸': 'mō',
      '摹': 'mó', '蘑': 'mó', '模': 'mó', '膜': 'mó', '摩': 'mó', '磨': 'mó', '魔': 'mó', '抹': 'mǒ',
      '末': 'mò', '莫': 'mò', '墨': 'mò', '默': 'mò', '沫': 'mò', '漠': 'mò', '陌': 'mò', '脉': 'mài',
      '牟': 'móu', '拇': 'mǔ', '牡': 'mǔ', '亩': 'mǔ', '姆': 'mǔ', '母': 'mǔ', '暮': 'mù', '幕': 'mù',
      '募': 'mù', '慕': 'mù', '木': 'mù', '目': 'mù', '睦': 'mù', '牧': 'mù', '穆': 'mù', '拿': 'ná',
      '哪': 'nǎ', '呐': 'nà', '纳': 'nà', '那': 'nà', '娜': 'nà', '纳': 'nà', '氖': 'nǎi', '乃': 'nǎi',
      '奶': 'nǎi', '耐': 'nài', '奈': 'nài', '南': 'nán', '男': 'nán', '难': 'nán', '囊': 'náng', '挠': 'náo',
      '脑': 'nǎo', '恼': 'nǎo', '闹': 'nào', '淖': 'nào', '呢': 'ne', '馁': 'něi', '嫩': 'nèn', '能': 'néng',
      '妮': 'nī', '霓': 'ní', '倪': 'ní', '泥': 'ní', '尼': 'ní', '拟': 'nǐ', '你': 'nǐ', '匿': 'nì',
      '腻': 'nì', '逆': 'nì', '溺': 'nì', '蔫': 'niān', '拈': 'niān', '年': 'nián', '碾': 'niǎn', '撵': 'niǎn',
      '念': 'niàn', '娘': 'niáng', '酿': 'niàng', '鸟': 'niǎo', '尿': 'niào', '捏': 'niē', '孽': 'niè', '啮': 'niè',
      '镊': 'niè', '镍': 'niè', '涅': 'niè', '您': 'nín', '柠': 'níng', '狞': 'níng', '凝': 'níng', '宁': 'níng',
      '拧': 'níng', '泞': 'nìng', '牛': 'niú', '扭': 'niǔ', '钮': 'niǔ', '纽': 'niǔ', '脓': 'nóng', '浓': 'nóng',
      '农': 'nóng', '弄': 'nòng', '奴': 'nú', '努': 'nǔ', '怒': 'nù', '女': 'nǚ', '暖': 'nuǎn', '虐': 'nüè',
      '疟': 'nüè', '挪': 'nuó', '懦': 'nuò', '糯': 'nuò', '哦': 'ó', '喔': 'ō', '噢': 'ō', '哦': 'ò',
      '欧': 'ōu', '鸥': 'ōu', '殴': 'ōu', '瓯': 'ōu', '呕': 'ǒu', '偶': 'ǒu', '藕': 'ǒu', '沤': 'ōu',
      '啪': 'pā', '趴': 'pā', '爬': 'pá', '帕': 'pà', '怕': 'pà', '拍': 'pāi', '排': 'pái', '牌': 'pái',
      '徘': 'pái', '湃': 'pài', '派': 'pài', '攀': 'pān', '潘': 'pān', '盘': 'pán', '磐': 'pán', '盼': 'pàn',
      '畔': 'pàn', '判': 'pàn', '叛': 'pàn', '乓': 'pāng', '庞': 'páng', '旁': 'páng', '耪': 'páng', '胖': 'pàng',
      '抛': 'pāo', '咆': 'páo', '刨': 'páo', '炮': 'páo', '袍': 'páo', '跑': 'pǎo', '泡': 'pào', '炮': 'pào',
      '疱': 'pào', '呸': 'pēi', '胚': 'pēi', '培': 'péi', '裴': 'péi', '赔': 'péi', '陪': 'péi', '配': 'pèi',
      '佩': 'pèi', '沛': 'pèi', '盆': 'pén', '抨': 'pēng', '拌': 'pēng', '烹': 'pēng', '澎': 'péng', '彭': 'péng',
      '蓬': 'péng', '棚': 'péng', '硼': 'péng', '篷': 'péng', '膨胀': 'péng zhàng', '朋': 'péng', '鹏': 'péng', '捧': 'pěng',
      '碰': 'pèng', '坏': 'pī', '砒': 'pī', '批': 'pī', '披': 'pī', '劈': 'pī', '霹': 'pī', '匹': 'pǐ',
      '癖': 'pǐ', '屁': 'pì', '譬': 'pì', '篇': 'piān', '偏': 'piān', '片': 'piàn', '骗': 'piàn', '飘': 'piāo',
      '漂': 'piāo', '飘': 'piāo', '瓢': 'piáo', '票': 'piào', '撇': 'piē', '瞥': 'piē', '拼': 'pīn', '贫': 'pín',
      '频': 'pín', '品': 'pǐn', '聘': 'pìn', '乒': 'pīng', '坪': 'píng', '苹': 'píng', '萍': 'píng', '平': 'píng',
      '凭': 'píng', '瓶': 'píng', '评': 'píng', '屏': 'píng', '坡': 'pō', '泼': 'pō', '颇': 'pō', '婆': 'pó',
      '破': 'pò', '魄': 'pò', '迫': 'pò', '粕': 'pò', '剖': 'pōu', '扑': 'pū', '铺': 'pū', '仆': 'pū',
      '莆': 'pú', '葡': 'pú', '菩': 'pú', '蒲': 'pú', '璞': 'pú', '濮': 'pú', '朴': 'pǔ', '圃': 'pǔ',
      '普': 'pǔ', '浦': 'pǔ', '谱': 'pǔ', '曝': 'pù', '瀑': 'pù', '期': 'qī', '欺': 'qī', '栖': 'qī',
      '戚': 'qī', '妻': 'qī', '七': 'qī', '凄': 'qī', '漆': 'qī', '柒': 'qī', '沏': 'qī', '其': 'qí',
      '棋': 'qí', '奇': 'qí', '歧': 'qí', '畦': 'qí', '崎': 'qí', '脐': 'qí', '齐': 'qí', '旗': 'qí',
      '祁': 'qí', '骑': 'qí', '崎': 'qí', '淇': 'qí', '祈': 'qí', '淇': 'qí', '旗': 'qí', '鳍': 'qí',
      '乞': 'qǐ', '企': 'qǐ', '启': 'qǐ', '岂': 'qǐ', '起': 'qǐ', '杞': 'qǐ', '启': 'qǐ', '绮': 'qǐ',
      '气': 'qì', '汽': 'qì', '契': 'qì', '砌': 'qì', '器': 'qì', '气': 'qì', '迄': 'qì', '弃': 'qì',
      '汽': 'qì', '泣': 'qì', '讫': 'qì', '掐': 'qiā', '恰': 'qià', '洽': 'qià', '牵': 'qiān', '扞': 'qiān',
      '钎': 'qiān', '铅': 'qiān', '千': 'qiān', '迁': 'qiān', '签': 'qiān', '仟': 'qiān', '谦': 'qiān', '乾': 'qián',
      '黔': 'qián', '钱': 'qián', '钳': 'qián', '前': 'qián', '潜': 'qián', '遣': 'qiǎn', '浅': 'qiǎn', '谴': 'qiǎn',
      '堑': 'qiàn', '嵌': 'qiàn', '欠': 'qiàn', '歉': 'qiàn', '枪': 'qiāng', '腔': 'qiāng', '羌': 'qiāng', '墙': 'qiáng',
      '蔷': 'qiáng', '强': 'qiáng', '抢': 'qiǎng', '襁': 'qiǎng', '锹': 'qiāo', '敲': 'qiāo', '悄': 'qiāo', '桥': 'qiáo',
      '瞧': 'qiáo', '侨': 'qiáo', '巧': 'qiǎo', '鞘': 'qiào', '撬': 'qiào', '翘': 'qiào', '俏': 'qiào', '窍': 'qiào',
      '切': 'qiē', '茄': 'qié', '且': 'qiě', '怯': 'qiè', '窃': 'qiè', '钦': 'qīn', '侵': 'qīn', '亲': 'qīn',
      '秦': 'qín', '琴': 'qín', '勤': 'qín', '芹': 'qín', '擒': 'qín', '禽': 'qín', '沁': 'qìn', '揿': 'qìn',
      '青': 'qīng', '轻': 'qīng', '氢': 'qīng', '倾': 'qīng', '卿': 'qīng', '清': 'qīng', '擎': 'qíng', '晴': 'qíng',
      '氰': 'qíng', '情': 'qíng', '顷': 'qǐng', '请': 'qǐng', '庆': 'qìng', '琼': 'qióng', '穷': 'qióng', '秋': 'qiū',
      '丘': 'qiū', '邱': 'qiū', '球': 'qiú', '求': 'qiú', '囚': 'qiú', '酋': 'qiú', '泅': 'qiú', '趋': 'qū',
      '区': 'qū', '屈': 'qū', '驱': 'qū', '渠': 'qú', '取': 'qǔ', '娶': 'qǔ', '龋': 'qǔ', '趣': 'qù',
      '去': 'qù', '圈': 'quān', '颧': 'quán', '权': 'quán', '醛': 'quán', '泉': 'quán', '全': 'quán', '痊': 'quán',
      '拳': 'quán', '券': 'quàn', '劝': 'quàn', '缺': 'quē', '炔': 'quē', '瘸': 'qué', '却': 'què', '鹊': 'què',
      '榷': 'què', '确': 'què', '雀': 'què', '裙': 'qún', '群': 'qún', '然': 'rán', '燃': 'rán', '冉': 'rǎn',
      '染': 'rǎn', '瓤': 'ráng', '壤': 'rǎng', '攘': 'rǎng', '嚷': 'rǎng', '让': 'ràng', '饶': 'ráo', '扰': 'rǎo',
      '绕': 'rào', '惹': 'rě', '热': 'rè', '壬': 'rén', '仁': 'rén', '人': 'rén', '忍': 'rěn', '韧': 'rèn',
      '任': 'rèn', '认': 'rèn', '刃': 'rèn', '妊': 'rèn', '纫': 'rèn', '扔': 'rēng', '仍': 'réng', '日': 'rì',
      '戎': 'róng', '茸': 'róng', '蓉': 'róng', '荣': 'róng', '融': 'róng', '熔': 'róng', '溶': 'róng', '容': 'róng',
      '绒': 'róng', '冗': 'rǒng', '柔': 'róu', '揉': 'róu', '鞣': 'róu', '肉': 'ròu', '茹': 'rú', '蠕': 'rú',
      '儒': 'rú', '孺': 'rú', '如': 'rú', '辱': 'rǔ', '乳': 'rǔ', '汝': 'rǔ', '入': 'rù', '褥': 'rù',
      '软': 'ruǎn', '阮': 'ruǎn', '蕊': 'ruǐ', '瑞': 'ruì', '锐': 'ruì', '闰': 'rùn', '润': 'rùn', '若': 'ruò',
      '弱': 'ruò', '撒': 'sā', '洒': 'sǎ', '萨': 'sà', '腮': 'sāi', '鳃': 'sāi', '塞': 'sāi', '赛': 'sài',
      '三': 'sān', '叁': 'sān', '伞': 'sǎn', '散': 'sàn', '桑': 'sāng', '嗓': 'sǎng', '丧': 'sàng', '搔': 'sāo',
      '骚': 'sāo', '扫': 'sǎo', '嫂': 'sǎo', '瑟': 'sè', '色': 'sè', '涩': 'sè', '森': 'sēn', '僧': 'sēng',
      '莎': 'shā', '砂': 'shā', '杀': 'shā', '刹': 'shā', '沙': 'shā', '纱': 'shā', '傻': 'shǎ', '啥': 'shá',
      '煞': 'shà', '筛': 'shāi', '晒': 'shài', '珊': 'shān', '苫': 'shān', '杉': 'shān', '山': 'shān', '删': 'shān',
      '煽': 'shān', '衫': 'shān', '闪': 'shǎn', '陕': 'shǎn', '赡': 'shàn', '擅': 'shàn', '膳': 'shàn', '善': 'shàn',
      '汕': 'shàn', '扇': 'shàn', '缮': 'shàn', '墒': 'shāng', '伤': 'shāng', '商': 'shāng', '赏': 'shǎng', '晌': 'shǎng',
      '上': 'shàng', '尚': 'shàng', '裳': 'shang', '捎': 'shāo', '梢': 'shāo', '烧': 'shāo', '稍': 'shāo', '勺': 'sháo',
      '韶': 'sháo', '少': 'shǎo', '绍': 'shào', '邵': 'shào', '哨': 'shào', '奢': 'shē', '赊': 'shē', '蛇': 'shé',
      '舌': 'shé', '舍': 'shě', '赦': 'shè', '摄': 'shè', '射': 'shè', '慑': 'shè', '涉': 'shè', '社': 'shè',
      '设': 'shè', '砷': 'shēn', '申': 'shēn', '呻': 'shēn', '伸': 'shēn', '身': 'shēn', '深': 'shēn', '娠': 'shēn',
      '绅': 'shēn', '神': 'shén', '沈': 'shěn', '审': 'shěn', '婶': 'shěn', '甚': 'shèn', '肾': 'shèn', '慎': 'shèn',
      '渗': 'shèn', '声': 'shēng', '生': 'shēng', '甥': 'shēng', '牲': 'shēng', '升': 'shēng', '绳': 'shéng', '省': 'shěng',
      '盛': 'shèng', '剩': 'shèng', '胜': 'shèng', '圣': 'shèng', '师': 'shī', '失': 'shī', '狮': 'shī', '湿': 'shī',
      '诗': 'shī', '尸': 'shī', '虱': 'shī', '十': 'shí', '石': 'shí', '拾': 'shí', '时': 'shí', '什': 'shí',
      '食': 'shí', '蚀': 'shí', '实': 'shí', '史': 'shǐ', '矢': 'shǐ', '使': 'shǐ', '屎': 'shǐ', '始': 'shǐ',
      '式': 'shì', '示': 'shì', '士': 'shì', '世': 'shì', '柿': 'shì', '事': 'shì', '拭': 'shì', '誓': 'shì',
      '逝': 'shì', '势': 'shì', '是': 'shì', '嗜': 'shì', '噬': 'shì', '适': 'shì', '仕': 'shì', '侍': 'shì',
      '释': 'shì', '饰': 'shì', '氏': 'shì', '市': 'shì', '恃': 'shì', '室': 'shì', '视': 'shì', '试': 'shì',
      '收': 'shōu', '手': 'shǒu', '首': 'shǒu', '守': 'shǒu', '寿': 'shòu', '授': 'shòu', '售': 'shòu', '受': 'shòu',
      '瘦': 'shòu', '兽': 'shòu', '蔬': 'shū', '枢': 'shū', '梳': 'shū', '殊': 'shū', '抒': 'shū', '输': 'shū',
      '叔': 'shū', '舒': 'shū', '淑': 'shū', '疏': 'shū', '书': 'shū', '赎': 'shú', '孰': 'shú', '熟': 'shú',
      '薯': 'shǔ', '暑': 'shǔ', '署': 'shǔ', '黍': 'shǔ', '鼠': 'shǔ', '属': 'shǔ', '术': 'shù', '述': 'shù',
      '树': 'shù', '束': 'shù', '恕': 'shù', '竖': 'shù', '墅': 'shù', '数': 'shù', '漱': 'shù', '恕': 'shù',
      '刷': 'shuā', '耍': 'shuǎ', '摔': 'shuāi', '衰': 'shuāi', '甩': 'shuǎi', '帅': 'shuài', '栓': 'shuān', '拴': 'shuān',
      '霜': 'shuāng', '双': 'shuāng', '爽': 'shuǎng', '谁': 'shuí', '水': 'shuǐ', '睡': 'shuì', '税': 'shuì', '吮': 'shǔn',
      '瞬': 'shùn', '顺': 'shùn', '舜': 'shùn', '说': 'shuō', '硕': 'shuò', '朔': 'shuò', '烁': 'shuò', '斯': 'sī',
      '撕': 'sī', '嘶': 'sī', '思': 'sī', '私': 'sī', '司': 'sī', '丝': 'sī', '死': 'sǐ', '肆': 'sì',
      '寺': 'sì', '四': 'sì', '伺': 'sì', '似': 'sì', '饲': 'sì', '巳': 'sì', '松': 'sōng', '耸': 'sǒng',
      '怂': 'sǒng', '颂': 'sòng', '送': 'sòng', '宋': 'sòng', '讼': 'sòng', '诵': 'sòng', '搜': 'sōu', '艘': 'sōu',
      '擞': 'sǒu', '苏': 'sū', '酥': 'sū', '俗': 'sú', '素': 'sù', '速': 'sù', '粟': 'sù', '塑': 'sù',
      '溯': 'sù', '肃': 'sù', '酸': 'suān', '蒜': 'suàn', '算': 'suàn', '虽': 'suī', '隋': 'suí', '随': 'suí',
      '绥': 'suí', '髓': 'suǐ', '碎': 'suì', '岁': 'suì', '穗': 'suì', '遂': 'suì', '孙': 'sūn', '损': 'sǔn',
      '笋': 'sǔn', '蓑': 'suō', '梭': 'suō', '唆': 'suō', '缩': 'suō', '索': 'suǒ', '锁': 'suǒ', '所': 'suǒ',
      '塌': 'tā', '他': 'tā', '它': 'tā', '她': 'tā', '塔': 'tǎ', '獭': 'tǎ', '挞': 'tà', '蹋': 'tà',
      '踏': 'tà', '胎': 'tāi', '苔': 'tái', '抬': 'tái', '台': 'tái', '泰': 'tài', '酞': 'tài', '太': 'tài',
      '态': 'tài', '泰': 'tài', '佣': 'tān', '摊': 'tān', '贪': 'tān', '瘫': 'tān', '滩': 'tān', '坛': 'tán',
      '檀': 'tán', '痰': 'tán', '潭': 'tán', '谈': 'tán', '坦': 'tǎn', '毯': 'tǎn', '袒': 'tǎn', '碳': 'tàn',
      '探': 'tàn', '叹': 'tàn', '炭': 'tàn', '汤': 'tāng', '塘': 'táng', '搪': 'táng', '堂': 'táng', '棠': 'táng',
      '膛': 'táng', '唐': 'táng', '糖': 'táng', '倘': 'tǎng', '淌': 'tǎng', '躺': 'tǎng', '淌': 'tǎng', '趟': 'tàng',
      '烫': 'tàng', '掏': 'tāo', '涛': 'tāo', '滔': 'tāo', '绦': 'tāo', '萄': 'táo', '桃': 'táo', '逃': 'táo',
      '淘': 'táo', '陶': 'táo', '讨': 'tǎo', '套': 'tào', '特': 'tè', '藤': 'téng', '腾': 'téng', '疼': 'téng',
      '誊': 'téng', '梯': 'tī', '踢': 'tī', '锑': 'tī', '提': 'tí', '题': 'tí', '蹄': 'tí', '啼': 'tí',
      '体': 'tǐ', '替': 'tì', '嚏': 'tì', '惕': 'tì', '剃': 'tì', '屉': 'tì', '天': 'tiān', '添': 'tiān',
      '填': 'tián', '田': 'tián', '甜': 'tián', '恬': 'tián', '舔': 'tiǎn', '腆': 'tiǎn', '挑': 'tiāo', '条': 'tiáo',
      '迢': 'tiáo', '眺': 'tiào', '跳': 'tiào', '贴': 'tiē', '铁': 'tiě', '帖': 'tiè', '听': 'tīng', '厅': 'tīng',
      '汀': 'tīng', '亭': 'tíng', '停': 'tíng', '庭': 'tíng', '挺': 'tǐng', '艇': 'tǐng', '通': 'tōng', '桐': 'tóng',
      '酮': 'tóng', '瞳': 'tóng', '同': 'tóng', '铜': 'tóng', '彤': 'tóng', '童': 'tóng', '桶': 'tǒng', '捅': 'tǒng',
      '筒': 'tǒng', '统': 'tǒng', '痛': 'tòng', '偷': 'tōu', '投': 'tóu', '头': 'tóu', '透': 'tòu', '秃': 'tū',
      '突': 'tū', '图': 'tú', '徒': 'tú', '途': 'tú', '涂': 'tú', '屠': 'tú', '土': 'tǔ', '吐': 'tǔ',
      '兔': 'tù', '湍': 'tuān', '团': 'tuán', '推': 'tuī', '颓': 'tuí', '腿': 'tuǐ', '蜕': 'tuì', '褪': 'tuì',
      '退': 'tuì', '吞': 'tūn', '屯': 'tún', '臀': 'tún', '拖': 'tuō', '托': 'tuō', '脱': 'tuō', '鸵': 'tuó',
      '陀': 'tuó', '驮': 'tuó', '驼': 'tuó', '椭': 'tuǒ', '妥': 'tuǒ', '拓': 'tuò', '唾': 'tuò', '挖': 'wā',
      '哇': 'wā', '洼': 'wā', '蛙': 'wā', '瓦': 'wǎ', '袜': 'wà', '歪': 'wāi', '外': 'wài', '豌': 'wān',
      '弯': 'wān', '湾': 'wān', '玩': 'wán', '顽': 'wán', '丸': 'wán', '烷': 'wán', '完': 'wán', '碗': 'wǎn',
      '挽': 'wǎn', '晚': 'wǎn', '皖': 'wǎn', '惋': 'wǎn', '宛': 'wǎn', '婉': 'wǎn', '万': 'wàn', '腕': 'wàn',
      '汪': 'wāng', '王': 'wáng', '亡': 'wáng', '枉': 'wǎng', '网': 'wǎng', '往': 'wǎng', '旺': 'wàng', '望': 'wàng',
      '忘': 'wàng', '妄': 'wàng', '威': 'wēi', '巍': 'wēi', '微': 'wēi', '危': 'wēi', '韦': 'wéi', '违': 'wéi',
      '桅': 'wéi', '围': 'wéi', '唯': 'wéi', '惟': 'wéi', '为': 'wéi', '潍': 'wéi', '维': 'wéi', '苇': 'wěi',
      '萎': 'wěi', '委': 'wěi', '伟': 'wěi', '伪': 'wěi', '尾': 'wěi', '纬': 'wěi', '未': 'wèi', '蔚': 'wèi',
      '味': 'wèi', '畏': 'wèi', '胃': 'wèi', '喂': 'wèi', '魏': 'wèi', '位': 'wèi', '渭': 'wèi', '谓': 'wèi',
      '尉': 'wèi', '慰': 'wèi', '卫': 'wèi', '瘟': 'wēn', '温': 'wēn', '蚊': 'wén', '文': 'wén', '闻': 'wén',
      '纹': 'wén', '吻': 'wěn', '稳': 'wěn', '紊': 'wěn', '问': 'wèn', '嗡': 'wēng', '翁': 'wēng', '瓮': 'wèng',
      '挝': 'wō', '蜗': 'wō', '涡': 'wō', '窝': 'wō', '我': 'wǒ', '斡': 'wò', '卧': 'wò', '握': 'wò',
      '沃': 'wò', '巫': 'wū', '呜': 'wū', '钨': 'wū', '乌': 'wū', '污': 'wū', '诬': 'wū', '屋': 'wū',
      '无': 'wú', '芜': 'wú', '梧': 'wú', '吾': 'wú', '吴': 'wú', '毋': 'wú', '武': 'wǔ', '五': 'wǔ',
      '捂': 'wǔ', '午': 'wǔ', '舞': 'wǔ', '伍': 'wǔ', '侮': 'wǔ', '坞': 'wù', '戊': 'wù', '雾': 'wù',
      '晤': 'wù', '物': 'wù', '勿': 'wù', '务': 'wù', '悟': 'wù', '误': 'wù', '昔': 'xī', '熙': 'xī',
      '析': 'xī', '西': 'xī', '硒': 'xī', '矽': 'xī', '晰': 'xī', '嘻': 'xī', '吸': 'xī', '锡': 'xī',
      '牺': 'xī', '稀': 'xī', '息': 'xī', '希': 'xī', '悉': 'xī', '膝': 'xī', '夕': 'xī', '惜': 'xī',
      '熄': 'xī', '烯': 'xī', '溪': 'xī', '汐': 'xī', '犀': 'xī', '檄': 'xī', '袭': 'xí', '席': 'xí',
      '习': 'xí', '媳': 'xí', '喜': 'xǐ', '铣': 'xǐ', '洗': 'xǐ', '系': 'xì', '隙': 'xì', '戏': 'xì',
      '细': 'xì', '瞎': 'xiā', '虾': 'xiā', '匣': 'xiá', '霞': 'xiá', '辖': 'xiá', '暇': 'xiá', '峡': 'xiá',
      '侠': 'xiá', '狭': 'xiá', '下': 'xià', '厦': 'xià', '夏': 'xià', '吓': 'xià', '掀': 'xiān', '锨': 'xiān',
      '先': 'xiān', '仙': 'xiān', '鲜': 'xiān', '纤': 'xiān', '咸': 'xián', '贤': 'xián', '衔': 'xián', '舷': 'xián',
      '闲': 'xián', '涎': 'xián', '弦': 'xián', '嫌': 'xián', '显': 'xiǎn', '险': 'xiǎn', '现': 'xiàn', '献': 'xiàn',
      '县': 'xiàn', '腺': 'xiàn', '馅': 'xiàn', '羡': 'xiàn', '宪': 'xiàn', '陷': 'xiàn', '限': 'xiàn', '线': 'xiàn',
      '相': 'xiāng', '厢': 'xiāng', '镶': 'xiāng', '香': 'xiāng', '箱': 'xiāng', '襄': 'xiāng', '湘': 'xiāng', '乡': 'xiāng',
      '翔': 'xiáng', '祥': 'xiáng', '详': 'xiáng', '想': 'xiǎng', '响': 'xiǎng', '享': 'xiǎng', '项': 'xiàng', '巷': 'xiàng',
      '橡': 'xiàng', '像': 'xiàng', '向': 'xiàng', '象': 'xiàng', '萧': 'xiāo', '硝': 'xiāo', '霄': 'xiāo', '削': 'xiāo',
      '哮': 'xiāo', '嚣': 'xiāo', '销': 'xiāo', '消': 'xiāo', '宵': 'xiāo', '淆': 'xiāo', '小': 'xiǎo', '孝': 'xiǎo',
      '校': 'xiào', '肖': 'xiào', '啸': 'xiào', '笑': 'xiào', '效': 'xiào', '楔': 'xiē', '些': 'xiē', '歇': 'xiē',
      '蝎': 'xiē', '鞋': 'xié', '协': 'xié', '挟': 'xié', '携': 'xié', '邪': 'xié', '斜': 'xié', '胁': 'xié',
      '谐': 'xié', '写': 'xiě', '械': 'xiè', '卸': 'xiè', '蟹': 'xiè', '懈': 'xiè', '泄': 'xiè', '泻': 'xiè',
      '谢': 'xiè', '屑': 'xiè', '薪': 'xīn', '芯': 'xīn', '锌': 'xīn', '欣': 'xīn', '辛': 'xīn', '新': 'xīn',
      '忻': 'xīn', '心': 'xīn', '信': 'xìn', '衅': 'xìn', '星': 'xīng', '腥': 'xīng', '猩': 'xīng', '惺': 'xīng',
      '兴': 'xīng', '刑': 'xíng', '型': 'xíng', '形': 'xíng', '邢': 'xíng', '行': 'xíng', '醒': 'xǐng', '幸': 'xìng',
      '杏': 'xìng', '性': 'xìng', '姓': 'xìng', '兄': 'xiōng', '凶': 'xiōng', '胸': 'xiōng', '匈': 'xiōng', '汹': 'xiōng',
      '雄': 'xióng', '熊': 'xióng', '休': 'xiū', '修': 'xiū', '羞': 'xiū', '朽': 'xiǔ', '嗅': 'xiù', '锈': 'xiù',
      '秀': 'xiù', '袖': 'xiù', '绣': 'xiù', '戌': 'xū', '需': 'xū', '虚': 'xū', '嘘': 'xū', '须': 'xū',
      '徐': 'xú', '许': 'xǔ', '蓄': 'xù', '酗': 'xù', '叙': 'xù', '旭': 'xù', '序': 'xù', '畜': 'xù',
      '恤': 'xù', '絮': 'xù', '婿': 'xù', '绪': 'xù', '续': 'xù', '轩': 'xuān', '喧': 'xuān', '宣': 'xuān',
      '悬': 'xuán', '旋': 'xuán', '玄': 'xuán', '选': 'xuǎn', '癣': 'xuǎn', '眩': 'xuàn', '绚': 'xuàn', '靴': 'xuē',
      '薛': 'xuē', '学': 'xué', '穴': 'xué', '雪': 'xuě', '血': 'xuè', '熏': 'xūn', '循': 'xún', '旬': 'xún',
      '询': 'xún', '寻': 'xún', '驯': 'xùn', '巡': 'xún', '殉': 'xùn', '汛': 'xùn', '训': 'xùn', '讯': 'xùn',
      '逊': 'xùn', '迅': 'xùn', '压': 'yā', '押': 'yā', '鸦': 'yā', '鸭': 'yā', '呀': 'yā', '丫': 'yā',
      '芽': 'yá', '牙': 'yá', '蚜': 'yá', '崖': 'yá', '衙': 'yá', '涯': 'yá', '雅': 'yǎ', '哑': 'yǎ',
      '亚': 'yà', '讶': 'yà', '焉': 'yān', '咽': 'yān', '阉': 'yān', '烟': 'yān', '淹': 'yān', '盐': 'yán',
      '严': 'yán', '研': 'yán', '蜒': 'yán', '岩': 'yán', '延': 'yán', '言': 'yán', '颜': 'yán', '阎': 'yán',
      '炎': 'yán', '沿': 'yán', '奄': 'yǎn', '掩': 'yǎn', '眼': 'yǎn', '衍': 'yǎn', '演': 'yǎn', '艳': 'yàn',
      '堰': 'yàn', '燕': 'yàn', '厌': 'yàn', '砚': 'yàn', '雁': 'yàn', '唁': 'yàn', '彦': 'yàn', '焰': 'yàn',
      '宴': 'yàn', '谚': 'yàn', '验': 'yàn', '殃': 'yāng', '央': 'yāng', '鸯': 'yāng', '秧': 'yāng', '杨': 'yáng',
      '扬': 'yáng', '佯': 'yáng', '疡': 'yáng', '羊': 'yáng', '洋': 'yáng', '阳': 'yáng', '氧': 'yǎng', '仰': 'yǎng',
      '痒': 'yǎng', '养': 'yǎng', '样': 'yàng', '漾': 'yàng', '邀': 'yāo', '腰': 'yāo', '妖': 'yāo', '瑶': 'yáo',
      '摇': 'yáo', '尧': 'yáo', '遥': 'yáo', '窑': 'yáo', '谣': 'yáo', '姚': 'yáo', '咬': 'yǎo', '舀': 'yǎo',
      '药': 'yào', '要': 'yào', '耀': 'yào', '椰': 'yē', '噎': 'yē', '耶': 'yē', '爷': 'yé', '野': 'yě',
      '冶': 'yě', '也': 'yě', '页': 'yè', '掖': 'yè', '业': 'yè', '叶': 'yè', '曳': 'yè', '腋': 'yè',
      '夜': 'yè', '液': 'yè', '一': 'yī', '壹': 'yī', '医': 'yī', '揖': 'yī', '铱': 'yī', '依': 'yī',
      '伊': 'yī', '衣': 'yī', '颐': 'yí', '夷': 'yí', '遗': 'yí', '移': 'yí', '仪': 'yí', '胰': 'yí',
      '疑': 'yí', '沂': 'yí', '宜': 'yí', '姨': 'yí', '彝': 'yí', '椅': 'yǐ', '蚁': 'yǐ', '倚': 'yǐ',
      '已': 'yǐ', '乙': 'yǐ', '矣': 'yǐ', '以': 'yǐ', '艺': 'yì', '抑': 'yì', '易': 'yì', '邑': 'yì',
      '屹': 'yì', '亿': 'yì', '役': 'yì', '臆': 'yì', '逸': 'yì', '肄': 'yì', '疫': 'yì', '亦': 'yì',
      '裔': 'yì', '意': 'yì', '毅': 'yì', '忆': 'yì', '义': 'yì', '益': 'yì', '溢': 'yì', '诣': 'yì',
      '议': 'yì', '谊': 'yì', '译': 'yì', '异': 'yì', '翼': 'yì', '翌': 'yì', '绎': 'yì', '茵': 'yīn',
      '荫': 'yīn', '因': 'yīn', '殷': 'yīn', '音': 'yīn', '阴': 'yīn', '姻': 'yīn', '吟': 'yín', '银': 'yín',
      '淫': 'yín', '寅': 'yín', '饮': 'yǐn', '尹': 'yǐn', '引': 'yǐn', '隐': 'yǐn', '印': 'yìn', '英': 'yīng',
      '樱': 'yīng', '婴': 'yīng', '鹰': 'yīng', '应': 'yīng', '缨': 'yīng', '莹': 'yíng', '萤': 'yíng', '营': 'yíng',
      '荧': 'yíng', '蝇': 'yíng', '迎': 'yíng', '赢': 'yíng', '盈': 'yíng', '影': 'yǐng', '颖': 'yǐng', '硬': 'yìng',
      '映': 'yìng', '哟': 'yō', '拥': 'yōng', '佣': 'yōng', '臃': 'yōng', '痈': 'yōng', '庸': 'yōng', '雍': 'yōng',
      '踊': 'yǒng', '蛹': 'yǒng', '咏': 'yǒng', '泳': 'yǒng', '涌': 'yǒng', '永': 'yǒng', '恿': 'yǒng', '勇': 'yǒng',
      '用': 'yòng', '幽': 'yōu', '悠': 'yōu', '优': 'yōu', '忧': 'yōu', '犹': 'yóu', '由': 'yóu', '邮': 'yóu',
      '铀': 'yóu', '犹': 'yóu', '油': 'yóu', '游': 'yóu', '酉': 'yǒu', '有': 'yǒu', '友': 'yǒu', '右': 'yòu',
      '佑': 'yòu', '釉': 'yòu', '诱': 'yòu', '又': 'yòu', '幼': 'yòu', '迂': 'yū', '淤': 'yū', '于': 'yú',
      '盂': 'yú', '榆': 'yú', '虞': 'yú', '愚': 'yú', '舆': 'yú', '余': 'yú', '俞': 'yú', '逾': 'yú',
      '鱼': 'yú', '愉': 'yú', '渝': 'yú', '渔': 'yú', '隅': 'yú', '予': 'yú', '娱': 'yú', '雨': 'yǔ',
      '与': 'yǔ', '屿': 'yǔ', '禹': 'yǔ', '宇': 'yǔ', '语': 'yǔ', '羽': 'yǔ', '玉': 'yù', '域': 'yù',
      '芋': 'yù', '郁': 'yù', '吁': 'yù', '遇': 'yù', '喻': 'yù', '峪': 'yù', '御': 'yù', '愈': 'yù',
      '欲': 'yù', '狱': 'yù', '育': 'yù', '誉': 'yù', '浴': 'yù', '寓': 'yù', '裕': 'yù', '预': 'yù',
      '豫': 'yù', '驭': 'yù', '鸳': 'yuān', '渊': 'yuān', '冤': 'yuān', '元': 'yuán', '垣': 'yuán', '袁': 'yuán',
      '原': 'yuán', '援': 'yuán', '辕': 'yuán', '园': 'yuán', '员': 'yuán', '圆': 'yuán', '猿': 'yuán', '源': 'yuán',
      '缘': 'yuán', '远': 'yuǎn', '苑': 'yuàn', '愿': 'yuàn', '怨': 'yuàn', '院': 'yuàn', '曰': 'yuē', '约': 'yuē',
      '越': 'yuè', '跃': 'yuè', '钥': 'yuè', '岳': 'yuè', '粤': 'yuè', '月': 'yuè', '悦': 'yuè', '阅': 'yuè',
      '耘': 'yún', '芸': 'yún', '韵': 'yùn', '孕': 'yùn', '匀': 'yún', '陨': 'yǔn', '允': 'yǔn', '运': 'yùn',
      '蕴': 'yùn', '酝': 'yùn', '晕': 'yūn', '韵': 'yùn', '孕': 'yùn', '匝': 'zā', '砸': 'zá', '杂': 'zá',
      '栽': 'zāi', '哉': 'zāi', '灾': 'zāi', '宰': 'zǎi', '载': 'zǎi', '再': 'zài', '在': 'zài', '咱': 'zán',
      '攒': 'zǎn', '暂': 'zàn', '赞': 'zàn', '赃': 'zāng', '脏': 'zāng', '葬': 'zàng', '遭': 'zāo', '糟': 'zāo',
      '凿': 'záo', '藻': 'zǎo', '枣': 'zǎo', '早': 'zǎo', '澡': 'zǎo', '蚤': 'zǎo', '躁': 'zào', '噪': 'zào',
      '造': 'zào', '皂': 'zào', '燥': 'zào', '责': 'zé', '择': 'zé', '则': 'zé', '泽': 'zé', '贼': 'zéi',
      '怎': 'zěn', '增': 'zēng', '憎': 'zēng', '曾': 'zēng', '赠': 'zèng', '锃': 'zèng', '甑': 'zèng', '扎': 'zhā',
      '喳': 'zhā', '渣': 'zhā', '札': 'zhá', '轧': 'zhá', '铡': 'zhá', '闸': 'zhá', '眨': 'zhǎ', '栅': 'zhà',
      '榨': 'zhà', '咋': 'zhà', '乍': 'zhà', '炸': 'zhà', '诈': 'zhà', '摘': 'zhāi', '斋': 'zhāi', '宅': 'zhái',
      '窄': 'zhǎi', '债': 'zhài', '寨': 'zhài', '瞻': 'zhān', '毡': 'zhān', '詹': 'zhān', '粘': 'zhān', '沾': 'zhān',
      '盏': 'zhǎn', '斩': 'zhǎn', '辗': 'zhǎn', '崭': 'zhǎn', '展': 'zhǎn', '蘸': 'zhàn', '栈': 'zhàn', '占': 'zhàn',
      '战': 'zhàn', '站': 'zhàn', '湛': 'zhàn', '绽': 'zhàn', '樟': 'zhāng', '璋': 'zhāng', '彰': 'zhāng', '漳': 'zhāng',
      '张': 'zhāng', '掌': 'zhǎng', '涨': 'zhǎng', '杖': 'zhàng', '丈': 'zhàng', '仗': 'zhàng', '帐': 'zhàng', '账': 'zhàng',
      '仗': 'zhàng', '胀': 'zhàng', '瘴': 'zhàng', '障': 'zhàng', '招': 'zhāo', '昭': 'zhāo', '找': 'zhǎo', '沼': 'zhǎo',
      '召': 'zhào', '兆': 'zhào', '赵': 'zhào', '罩': 'zhào', '肇': 'zhào', '照': 'zhào', '罩': 'zhào', '招': 'zhāo',
      '遮': 'zhē', '折': 'zhé', '哲': 'zhé', '蛰': 'zhé', '辙': 'zhé', '者': 'zhě', '锗': 'zhě', '蔗': 'zhè',
      '这': 'zhè', '浙': 'zhè', '珍': 'zhēn', '斟': 'zhēn', '真': 'zhēn', '甄': 'zhēn', '砧': 'zhēn', '臻': 'zhēn',
      '贞': 'zhēn', '针': 'zhēn', '侦': 'zhēn', '枕': 'zhěn', '疹': 'zhěn', '诊': 'zhěn', '震': 'zhèn', '振': 'zhèn',
      '镇': 'zhèn', '阵': 'zhèn', '蒸': 'zhēng', '睁': 'zhēng', '征': 'zhēng', '狰': 'zhēng', '争': 'zhēng', '怔': 'zhēng',
      '整': 'zhěng', '拯': 'zhěng', '正': 'zhèng', '政': 'zhèng', '帧': 'zhèng', '症': 'zhèng', '郑': 'zhèng', '证': 'zhèng',
      '芝': 'zhī', '枝': 'zhī', '支': 'zhī', '吱': 'zhī', '蜘': 'zhī', '知': 'zhī', '肢': 'zhī', '汁': 'zhī',
      '织': 'zhī', '职': 'zhí', '直': 'zhí', '植': 'zhí', '殖': 'zhí', '执': 'zhí', '值': 'zhí', '侄': 'zhí',
      '址': 'zhǐ', '指': 'zhǐ', '止': 'zhǐ', '趾': 'zhǐ', '只': 'zhǐ', '旨': 'zhǐ', '纸': 'zhǐ', '志': 'zhì',
      '挚': 'zhì', '掷': 'zhì', '至': 'zhì', '致': 'zhì', '置': 'zhì', '帜': 'zhì', '峙': 'zhì', '制': 'zhì',
      '智': 'zhì', '秩': 'zhì', '稚': 'zhì', '质': 'zhì', '炙': 'zhì', '痔': 'zhì', '滞': 'zhì', '治': 'zhì',
      '窒': 'zhì', '中': 'zhōng', '盅': 'zhōng', '忠': 'zhōng', '钟': 'zhōng', '衷': 'zhōng', '终': 'zhōng', '种': 'zhǒng',
      '肿': 'zhǒng', '重': 'zhòng', '仲': 'zhòng', '众': 'zhòng', '舟': 'zhōu', '周': 'zhōu', '洲': 'zhōu', '粥': 'zhōu',
      '轴': 'zhóu', '肘': 'zhǒu', '帚': 'zhǒu', '咒': 'zhòu', '皱': 'zhòu', '宙': 'zhòu', '昼': 'zhòu', '骤': 'zhòu',
      '珠': 'zhū', '株': 'zhū', '蛛': 'zhū', '朱': 'zhū', '猪': 'zhū', '诸': 'zhū', '诛': 'zhū', '逐': 'zhú',
      '竹': 'zhú', '烛': 'zhú', '煮': 'zhǔ', '拄': 'zhǔ', '瞩': 'zhǔ', '主': 'zhǔ', '著': 'zhù', '柱': 'zhù',
      '助': 'zhù', '蛀': 'zhù', '贮': 'zhù', '铸': 'zhù', '筑': 'zhù', '住': 'zhù', '注': 'zhù', '祝': 'zhù',
      '驻': 'zhù', '抓': 'zhuā', '爪': 'zhuǎ', '拽': 'zhuāi', '专': 'zhuān', '砖': 'zhuān', '转': 'zhuàn', '撰': 'zhuàn',
      '赚': 'zhuàn', '篆': 'zhuàn', '桩': 'zhuāng', '庄': 'zhuāng', '装': 'zhuāng', '妆': 'zhuāng', '撞': 'zhuàng', '壮': 'zhuàng',
      '状': 'zhuàng', '椎': 'zhuī', '锥': 'zhuī', '追': 'zhuī', '赘': 'zhuì', '坠': 'zhuì', '缀': 'zhuì', '谆': 'zhūn',
      '准': 'zhǔn', '捉': 'zhuō', '拙': 'zhuō', '卓': 'zhuó', '桌': 'zhuō', '琢': 'zhuó', '茁': 'zhuó', '着': 'zhuó',
      '灼': 'zhuó', '浊': 'zhuó', '酌': 'zhuó', '啄': 'zhuó', '着': 'zhe', '兹': 'zī', '咨': 'zī', '资': 'zī',
      '姿': 'zī', '滋': 'zī', '淄': 'zī', '孜': 'zī', '紫': 'zǐ', '仔': 'zǐ', '籽': 'zǐ', '滓': 'zǐ',
      '子': 'zǐ', '自': 'zì', '渍': 'zì', '字': 'zì', '恣': 'zì', '眦': 'zì', '渍': 'zì', '宗': 'zōng',
      '综': 'zōng', '总': 'zǒng', '纵': 'zòng', '邹': 'zōu', '陈': 'chén', '努': 'nǔ', '诉': 'sù', '陆': 'lù',
      '陈': 'chén', '陆': 'lù', '迪': 'dí', '汀': 'tīng', '酉': 'yǒu', '郁': 'yù',

      // 常见繁体字及其拼音映射
      '繁': 'fán', '體': 'tǐ', '字': 'zì', '愛': 'ài', '國': 'guó', '語': 'yǔ', '學': 'xué', '習': 'xí',
      '發': 'fā', '展': 'zhǎn', '開': 'kāi', '關': 'guān', '門': 'mén', '長': 'cháng', '風': 'fēng', '雲': 'yún',
      '雨': 'yǔ', '雪': 'xuě', '電': 'diàn', '龍': 'lóng', '鳳': 'fèng', '鵬': 'péng', '鶴': 'hè', '鷹': 'yīng',
      '龜': 'guī', '鯉': 'qiú', '鯨': 'biān', '鯉': 'liú', '鯊': 'zhā', '鯽': 'yōng', '鯡': 'tíng', '鱉': 'shàn',
      '鱗': 'shān', '鱘': 'zhā', '鱧': 'xiāng', '鱲': 'yáng', '鱻': 'yōng', '鱷': 'huà', '魷': 'è', '魚': 'yú',
      '鮭': 'chā', '鮬': 'qiā', '鮫': 'qiū', '鮮': 'xiān', '鯛': 'wēi', '鯡': 'tí', '鯰': 'nián', '鯁': 'xún',
      '鯔': 'jí', '鯤': 'kūn', '鯡': 'tíng', '鯛': 'wēi', '鯝': 'wǎ', '鯡': 'tíng', '鯵': 'suì', '鯶': 'xiāng',
      '鯇': 'biān', '鯐': 'shàn', '鯟': 'shān', '鯡': 'tíng', '鯧': 'yú', '鯰': 'nián', '鯔': 'jí', '鯤': 'kūn',
      '鯡': 'tíng', '鯛': 'wēi', '鯡': 'tíng', '鯡': 'tíng', '鯡': 'tíng', '鯡': 'tíng', '鯡': 'tíng', '鯡': 'tíng',
      '懷': 'huái', '戀': 'lǜ', '憂': 'yōu', '慮': 'lǜ', '戀': 'lǜ', '憐': 'lián', '憫': 'qiān', '憚': 'kǒng',
      '憤': 'kǎng', '憔': 'qiāo', '憊': 'cuì', '憸': 'qiàn', '憣': 'jiān', '憯': 'lián', '憫': 'qiān', '憭': 'qiào',
      '懍': 'jǐng', '懨': 'yān', '懸': 'xuán', '懺': 'qiān', '懼': 'jù', '懾': 'yì', '懷': 'huái', '戀': 'lǜ',
      '廣': 'guǎng', '廟': 'miào', '廢': 'qì', '廥': 'xiè', '廦': 'láng', '廧': 'zhì', '廨': 'xiè', '廩': 'shàn',
      '廬': 'yí', '廭': 'liào', '廮': 'luán', '廯': 'luǒ', '廰': 'lài', '廱': 'lài', '廲': 'lán', '廬': 'lì',
      '廭': 'liào', '廮': 'luán', '廯': 'luǒ', '廰': 'lài', '廱': 'lài', '廲': 'lán', '廬': 'lì', '廭': 'liào',
      '彌': 'huǎn', '彋': 'dié', '彎': 'wān', '彙': 'wān', '彚': 'wān', '彛': 'yì', '彜': 'diào', '彞': 'lì',
      '彠': 'yì', '彡': 'shān', '彣': 'shān', '彧': 'yù', '彨': 'zhì', '彫': 'diāo', '彧': 'yù', '彨': 'zhì',

      // 更多常见繁体字
      '乾': 'qián', '坤': 'kūn', '震': 'zhèn', '巽': 'xùn', '坎': 'kǎn', '離': 'lí', '兌': 'duì', '艮': 'gèn',
      '無': 'wú', '爲': 'wéi', '書': 'shū', '詩': 'shī', '樂': 'lè', '禮': 'lǐ', '智': 'zhì', '仁': 'rén',
      '義': 'yì', '禮': 'lǐ', '信': 'xìn', '溫': 'wēn', '良': 'liáng', '恭': 'gōng', '儉': 'jiǎn', '讓': 'ràng',
      '貞': 'zhēn', '亂': 'lun', '悌': 'tì', '誠': 'chéng', '謹': 'jǐn', '信': 'xìn', '厚': 'hòu', '寬': 'kuān',
      '敏': 'mǐn', '惠': 'huì', '貞': 'zhēn', '淑': 'shū', '貞': 'zhēn', '潔': 'jié', '貞': 'zhēn', '守': 'shǒu',
      '貞': 'zhēn', '真': 'zhēn', '善': 'shàn', '美': 'měi', '聖': 'shèng', '賢': 'xián', '和': 'hé', '平': 'píng',
      '安': 'ān', '寧': 'níng', '靜': 'jìng', '樂': 'lè', '壽': 'yuè', '康': 'kāng', '健': 'jiàn', '順': 'shùn',
      '福': 'fú', '壽': 'shòu', '富': 'fù', '貴': 'guì', '聰': 'shēng', '吉': 'jí', '祥': 'xiáng', '瑞': 'ruì',
      '喜': 'xǐ', '慶': 'qìng', '賀': 'hè', '祝': 'zhù', '賀': 'hè', '慶': 'qìng', '祝': 'zhù', '賀': 'hè',
      '春': 'chūn', '夏': 'xià', '秋': 'qiū', '冬': 'dōng', '季': 'jì', '節': 'jié', '氣': 'qì', '候': 'hòu',
      '時': 'shí', '間': 'jiān', '歲': 'suì', '年': 'nián', '月': 'yuè', '日': 'rì', '星': 'xīng', '辰': 'chén',
      '天': 'tiān', '地': 'dì', '山': 'shān', '川': 'chuān', '河': 'hé', '海': 'hǎi', '江': 'jiāng', '湖': 'hú',
      '泉': 'quán', '溪': 'xī', '林': 'lín', '木': 'mù', '花': 'huā', '草': 'cǎo', '竹': 'zhú', '梅': 'méi',
      '蘭': 'lán', '菊': 'jú', '松': 'sōng', '柳': 'liǔ', '桃': 'táo', '李': 'lǐ', '杏': 'xìng', '梨': 'lí',
      '鳥': 'yīng', '鵲': 'wù', '鴻': 'hóng', '鵝': 'é', '鴇': 'yā', '鴕': 'yān', '鴛': 'hóng', '鶯': 'hú',
      '鳳': 'fèng', '凰': 'huáng', '龍': 'lóng', '麟': 'lín', '龜': 'guī', '龜': 'gui', '鯤': 'qiú', '鯨': 'biān',
      '馬': 'mǎ', '牛': 'niú', '羊': 'yáng', '豬': 'zhū', '狗': 'gǒu', '��': 'māo', '��': 'niǎo', '鷄': 'yīng',
      '魚': 'yú', '鯨': 'biān', '鯉': 'liú', '鯊': 'zhā', '鯽': 'yōng', '鯡': 'tíng', '鱉': 'shàn', '鱗': 'shān',
      '鱘': 'zhā', '鱧': 'xiāng', '鱲': 'yáng', '鱻': 'yōng', '鱷': 'huà', '魷': 'è', '魚': 'yú', '鮭': 'chā', '鮬': 'qiā',
      '鮫': 'qiū', '鮮': 'xiān', '鯛': 'wēi', '鯡': 'tí', '鯰': 'nián', '鯁': 'xún', '鯔': 'jí', '鯤': 'kūn',
      '鯡': 'tíng', '鯛': 'wēi', '鯝': 'wǎ', '鯡': 'tíng', '鯵': 'suì', '鯶': 'xiāng', '鯇': 'biān', '鯐': 'shàn',
      '鯟': 'shān', '鯡': 'tíng', '鯧': 'yú', '鯰': 'nián', '鯔': 'jí', '鯤': 'kūn', '鯡': 'tíng', '鯛': 'wēi',
      '鯡': 'tíng', '鯡': 'tíng', '鯡': 'tíng', '鯡': 'tíng', '鯡': 'tíng', '鯡': 'tíng', '鯡': 'tíng',
      '懷': 'huái', '戀': 'lǜ', '憂': 'yōu', '慮': 'lǜ', '戀': 'lǜ', '憐': 'lián', '憫': 'qiān', '憚': 'kǒng',
      '憤': 'kǎng', '憔': 'qiāo', '憊': 'cuì', '憸': 'qiàn', '憣': 'jiān', '憯': 'lián', '憫': 'qiān', '憭': 'qiào',
      '懍': 'jǐng', '懨': 'yān', '懸': 'xuán', '懺': 'qiān', '懼': 'jù', '懾': 'yì', '懷': 'huái', '戀': 'lǜ',
      '廣': 'guǎng', '廟': 'miào', '廢': 'qì', '廥': 'xiè', '廦': 'láng', '廧': 'zhì', '廨': 'xiè', '廩': 'shàn',
      '廬': 'yí', '廭': 'liào', '廮': 'luán', '廯': 'luǒ', '廰': 'lài', '廱': 'lài', '廲': 'lán', '廬': 'lì',
      '廭': 'liào', '廮': 'luán', '廯': 'luǒ', '廰': 'lài', '廱': 'lài', '廲': 'lán', '廬': 'lì', '廭': 'liào',
      '彌': 'huǎn', '彋': 'dié', '彎': 'wān', '彙': 'wān', '彚': 'wān', '彛': 'yì', '彜': 'diào', '彞': 'lì',
      '彠': 'yì', '彡': 'shān', '彣': 'shān', '彧': 'yù', '彨': 'zhì', '彫': 'diāo', '彧': 'yù', '彨': 'zhì',

      // 常用偏旁部首繁体字
      '亻': 'rén', '亼': 'rù', '刂': 'dāo', '刄': 'liè', '刅': 'kǎi', '刎': 'miè', '刧': 'cì', '刪': 'huà',
      '刭': 'quán', '刯': 'yǔ', '刱': 'niè', '刳': 'chuāng', '刵': 'chuǎn', '制': 'jiān', '刷': 'jiǎn', '刼': 'jiě',
      '刾': 'jiè', '刽': 'qiè', '刿': 'qí', '劀': 'jiān', '劁': 'lùn', '劂': 'liè', '劃': 'qì', '劄': 'quán',
      '劅': 'què', '劆': 'xiàng', '劇': 'yōng', '劈': 'yí', '劉': 'jiǎ', '劊': 'jié', '劋': 'yāng', '劌': 'xìng',
      '劍': 'jiā', '劎': 'jìn', '劏': 'lù', '劐': 'liè', '劒': 'liè', '劔': 'guāng', '劕': 'kuàng', '劖': 'kuí',
      '劗': 'guì', '劘': 'guī', '劙': 'guāng', '劚': 'huà', '力': 'huà', '劜': 'jiān', '劢': 'jié', '劤': 'yè',
      '劥': 'yì', '劦': 'yì', '劧': 'yǎn', '动': 'yàn', '助': 'yè', '努': 'yì', '劬': 'yì', '劮': 'yì',
      '劯': 'yì', '劰': 'yí', '励': 'yí', '劶': 'yì', '劷': 'yì', '劸': 'yì', '効': 'yì', '劺': 'yì',
      '劻': 'yì', '劼': 'yì', '劽': 'yì', '劾': 'yì', '势': 'yì', '勀': 'lài', '勁': 'lǎo', '勂': 'láo',
      '務': 'wù', '勄': 'wù', '勆': 'wú', '勇': 'mào', '勤': 'qín', '勵': 'xī', '勳': 'xiū', '勷': 'yōng',
      '勹': 'yōng', '勻': 'zā', '勼': 'zá', '勽': 'zé', '勾': 'zé', '則': 'zé', '勻': 'suì',
      '勼': 'zé', '勽': 'zé', '勾': 'zé', '則': 'zé', '勻': 'suì', '勼': 'zé', '勽': 'zé', '勾': 'zé',
      '勼': 'zé', '勽': 'zé', '勾': 'zé', '則': 'zé', '勻': 'suì', '勼': 'zé', '勽': 'zé', '勾': 'zé',
      '勼': 'zé', '勽': 'zé', '勾': 'zé', '則': 'zé', '勻': 'suì', '勼': 'zé', '勽': 'zé', '勾': 'zé',
      '勼': 'zé', '勽': 'zé', '勾': 'zé', '則': 'zé', '勻': 'suì', '勼': 'zé', '勽': 'zé', '勾': 'zé',
      '勼': 'zé', '勽': 'zé', '勾': 'zé', '則': 'zé', '勻': 'suì', '勼': 'zé', '勽': 'zé', '勾': 'zé',
      '勼': 'zé', '勽': 'zé', '勾': 'zé', '則': 'zé', '勻': 'suì', '勼': 'zé', '勽': 'zé', '勾': 'zé'
    }

    // 按字符分割并转换为拼音
    const chars = text.split('')
    return chars.map(char => {
      // 标点符号和空格处理
      if (/[，。！？、；：\s]/.test(char)) {
        return { char: char, pinyin: '' }
      }
      // 查找拼音，找不到时显示原字符
      const pinyin = pinyinMap[char]
      return {
        char: char,
        pinyin: pinyin || ''
      }
    })
  },

  // 切换拼音显示
  togglePinyin: function() {
    this.setData({
      showPinyin: !this.data.showPinyin
    })
  },

  // 处理词语注释
  processWordAnnotations: function(poem) {
    const title = poem.title || ''
    const content = poem.content || ''

    // 根据诗词标题生成对应的词语注释
    const annotationsByTitle = {
      '静夜思': [
        { word: '床前', pinyin: 'chuáng qián', meaning: '床的前面。此处的"床"指井台或井栏，不是睡觉的床。' },
        { word: '明月光', pinyin: 'míng yuè guāng', meaning: '明亮的月光。' },
        { word: '疑', pinyin: 'yí', meaning: '怀疑，好像。' },
        { word: '地上霜', pinyin: 'dì shàng shuāng', meaning: '地面上结的霜。' },
        { word: '举头', pinyin: 'jǔ tóu', meaning: '抬起头。' },
        { word: '望明月', pinyin: 'wàng míng yuè', meaning: '望着天上的明月。' },
        { word: '低头', pinyin: 'dī tóu', meaning: '低下头。' },
        { word: '思故乡', pinyin: 'sī gù xiāng', meaning: '思念故乡。' }
      ],
      '春晓': [
        { word: '不觉晓', pinyin: 'bù jué xiǎo', meaning: '不知不觉天就亮了。' },
        { word: '处处', pinyin: 'chù chù', meaning: '到处，各处。' },
        { word: '啼鸟', pinyin: 'tí niǎo', meaning: '鸟的啼叫声。' },
        { word: '夜来', pinyin: 'yè lái', meaning: '昨天夜里。' },
        { word: '花落', pinyin: 'huā luò', meaning: '花被风雨打落。' }
      ],
      '登鹳雀楼': [
        { word: '白日', pinyin: 'bái rì', meaning: '太阳。' },
        { word: '依山尽', pinyin: 'yī shān jìn', meaning: '依傍着山沉没。' },
        { word: '入海流', pinyin: 'rù hǎi liú', meaning: '流入大海。' },
        { word: '欲穷', pinyin: 'yù qióng', meaning: '想要看到尽头。' },
        { word: '千里目', pinyin: 'qiān lǐ mù', meaning: '千里之外的景色。' },
        { word: '更上', pinyin: 'gèng shàng', meaning: '再登上。' },
        { word: '一层楼', pinyin: 'yī céng lóu', meaning: '更高的一层楼。' }
      ]
    }

    return annotationsByTitle[title] || []
  },

  // 处理详细赏析
  processDetailedAnalysis: function(poem) {
    const title = poem.title || ''

    const analysisByTitle = {
      '静夜思': [
        {
          type: 'structure',
          title: '结构分析',
          icon: '🏗️',
          content: '这首诗采用了"先写景，后抒情"的结构。前两句写景，描绘了月夜的静美景色；后两句抒情，表达了诗人的思乡之情。全诗情景交融，结构严谨。'
        },
        {
          type: 'artistic',
          title: '艺术特色',
          icon: '🎨',
          content: '1. 情景交融：通过明月、霜等自然景物，烘托思乡之情\n2. 语言朴素：用词简单明了，意境深远\n3. 节奏优美：五言绝句，音韵和谐\n4. 对比鲜明：室内与室外、天上与人间的对比'
        },
        {
          type: 'theme',
          title: '主题思想',
          icon: '💭',
          content: '这首诗表达了诗人对故乡的深切思念。通过在异乡的月夜所思所想，体现了中国传统文化中的思乡情怀和乡土情感。这种情感具有普遍性，能够引起读者的共鸣。'
        }
      ],
      '春晓': [
        {
          type: 'structure',
          title: '结构分析',
          icon: '🏗️',
          content: '这首诗采用"先写感受，后写联想"的结构。第一句写春眠的舒适感受，第二句写听到的鸟鸣，三四句写对昨夜风雨的联想和关心。'
        },
        {
          type: 'artistic',
          title: '艺术特色',
          icon: '🎨',
          content: '1. 自然生动：捕捉春天的典型声音和景象\n2. 情感真挚：表现对春天的珍爱之情\n3. 语言清新：用词简单，意境优美\n4. 结构巧妙：由近及远，由实到虚'
        },
        {
          type: 'theme',
          title: '主题思想',
          icon: '💭',
          content: '表现诗人对春天美好时光的珍惜和喜爱，以及对自然变化的敏感和关注。体现了人与自然的和谐关系和对生命的热爱。'
        }
      ]
    }

    return analysisByTitle[title] || []
  },

  // 切换赏析标签页
  switchAnalysisTab: function(e) {
    const index = e.currentTarget.dataset.index
    this.setData({ currentAnalysisTab: index })
  },

  // 查看作者详情
  onViewAuthorDetail: function() {
    const { authorInfo } = this.data
    if (!authorInfo) return

    wx.navigateTo({
      url: `/pages/author/detail/index?name=${encodeURIComponent(authorInfo.name)}`
    })
  },

  // 点击作品
  onWorkTap: function(e) {
    const title = e.currentTarget.dataset.title
    wx.showToast({
      title: `正在搜索《${title}》`,
      icon: 'none'
    })
  },

  // 计算年龄
  getLifeAge: function(birthYear, deathYear) {
    try {
      const birth = parseInt(birthYear.replace(/[^\d]/g, ''))
      const death = parseInt(deathYear.replace(/[^\d]/g, ''))
      return death - birth
    } catch (e) {
      return ''
    }
  },

  // 加载作者信息
  loadAuthorInfo: function(poem) {
    // 模拟作者数据
    const mockAuthors = {
      '李白': {
        name: '李白',
        dynasty: '唐',
        birth_year: '701年',
        death_year: '762年',
        bio: '李白（701年-762年），字太白，号青莲居士，唐朝伟大的浪漫主义诗人，被后人誉为"诗仙"。其诗风豪放飘逸，想象丰富，语言流转自然，音律和谐多变。',
        representative_works: ['将进酒', '静夜思', '望庐山瀑布', '早发白帝城'],
        works_count: 1000,
        famous_count: 50,
        avatar_url: '/assets/images/authors/libai.jpg'
      },
      '杜甫': {
        name: '杜甫',
        dynasty: '唐',
        birth_year: '712年',
        death_year: '770年',
        bio: '杜甫（712年-770年），字子美，自号少陵野老，唐朝伟大的现实主义诗人，被后人称为"诗圣"。其诗深刻反映了唐代安史之乱时期的社会矛盾。',
        representative_works: ['春望', '登高', '茅屋为秋风所破歌', '闻官军收河南河北'],
        works_count: 1500,
        famous_count: 80,
        avatar_url: '/assets/images/authors/dufu.jpg'
      },
      '苏轼': {
        name: '苏轼',
        dynasty: '宋',
        birth_year: '1037年',
        death_year: '1101年',
        bio: '苏轼（1037年-1101年），字子瞻，号东坡居士，北宋文学家、书法家、画家。是宋代文学最高成就的代表，诗、词、散文、书、画等方面取得很高成就。',
        representative_works: ['水调歌头·明月几时有', '念奴娇·赤壁怀古', '定风波', '江城子'],
        avatar_url: '/assets/images/authors/sushi.jpg'
      },
      '孟浩然': {
        name: '孟浩然',
        dynasty: '唐',
        birth_year: '689年',
        death_year: '740年',
        bio: '孟浩然（689年-740年），名浩，字浩然，襄州襄阳人，唐代诗人。与王维并称"王孟"，是盛唐山水田园诗派的代表人物。',
        representative_works: ['春晓', '过故人庄', '宿建德江', '望洞庭湖赠张丞相'],
        avatar_url: '/assets/images/authors/menghaoran.jpg'
      },
      '王之涣': {
        name: '王之涣',
        dynasty: '唐',
        birth_year: '688年',
        death_year: '742年',
        bio: '王之涣（688年-742年），字季凌，绛州人，唐代诗人。其诗以描写边塞风光著称，多被当时乐工制曲歌唱，名动一时。',
        representative_works: ['登鹳雀楼', '凉州词', '送别'],
        avatar_url: '/assets/images/authors/wangzhihuan.jpg'
      }
    }

    const authorInfo = mockAuthors[poem.author_name || poem.author] || null
    this.setData({ authorInfo })
  },

  // 加载学习记录
  loadLearningRecord: function(poem) {
    // 模拟学习数据
    const mockLearningRecord = {
      mastery: Math.floor(Math.random() * 100),
      total_time: Math.floor(Math.random() * 3600) + 60, // 1分钟到1小时
      stage_times: {
        stage1: Math.floor(Math.random() * 300) + 30,
        stage2: Math.floor(Math.random() * 600) + 60,
        stage3: Math.floor(Math.random() * 900) + 120,
        stage4: Math.floor(Math.random() * 1200) + 180,
        stage5: Math.floor(Math.random() * 600) + 60
      },
      weak_points: ['字词理解', '背诵技巧'].slice(0, Math.floor(Math.random() * 3) + 1),
      is_completed: Math.random() > 0.5,
      last_study_time: new Date().toISOString()
    }

    // 处理阶段信息
    const stageNames = this.data.stageNames
    const stageInfo = Object.keys(mockLearningRecord.stage_times).map(key => ({
      stage: key,
      name: stageNames[parseInt(key.replace('stage', '')) - 1],
      time: mockLearningRecord.stage_times[key]
    }))

    mockLearningRecord.stage_info = stageInfo

    this.setData({ learningRecord: mockLearningRecord })
  },

  // 图片预览
  onImagePreview: function(e) {
    const src = e.currentTarget.dataset.src
    const { image_urls } = this.data.poem

    wx.previewImage({
      current: src,
      urls: image_urls || []
    })
  },

  // 点击相关诗词
  onRelatedPoemTap: function(e) {
    const id = e.currentTarget.dataset.id
    wx.redirectTo({
      url: `/pages/poem/detail/index?id=${id}`
    })
  },

  // 评论功能
  onComment: function() {
    wx.showToast({
      title: '评论功能开发中',
      icon: 'none'
    })
  },

  // 更多功能
  onMore: function() {
    wx.showActionSheet({
      itemList: ['复制诗词', '字体大小', '夜间模式', '举报内容'],
      success: (res) => {
        const tapIndex = res.tapIndex
        switch(tapIndex) {
          case 0:
            this.copyPoem()
            break
          case 1:
            this.changeFontSize()
            break
          case 2:
            this.toggleDarkMode()
            break
          case 3:
            this.reportContent()
            break
        }
      }
    })
  },

  // 复制诗词
  copyPoem: function() {
    const { poem } = this.data
    const text = `${poem.title}\n${poem.dynasty_name}·${poem.author_name}\n${poem.content}`

    wx.setClipboardData({
      data: text,
      success: () => {
        wx.showToast({
          title: '已复制到剪贴板',
          icon: 'success'
        })
      }
    })
  },

  // 修改字体大小
  changeFontSize: function() {
    wx.showToast({
      title: '字体大小功能开发中',
      icon: 'none'
    })
  },

  // 切换夜间模式
  toggleDarkMode: function() {
    wx.showToast({
      title: '夜间模式功能开发中',
      icon: 'none'
    })
  },

  // 举报内容
  reportContent: function() {
    wx.showToast({
      title: '举报功能开发中',
      icon: 'none'
    })
  },

  onBack: function () {
    console.log('🔙 返回上一页')
    wx.navigateBack()
  },

  onShare: function () {
    console.log('📤 分享诗词')
    return {
      title: this.data.poem ? this.data.poem.title : '古诗词学习',
      path: `/pages/poem/detail/index?id=${this.data.poem ? this.data.poem.id : 1}`
    }
  },

  // 点击背景图片
  onBackgroundTap: function(e) {
    const seed = e.currentTarget.dataset.seed
    wx.showLoading({
      title: '正在生成背景...'
    })

    // 模拟生成过程
    setTimeout(() => {
      wx.hideLoading()
      wx.navigateTo({
        url: `/pages/background/generator/index?seed=${seed}&title=将进酒`
      })
    }, 1000)
  },

  // 生成新的诗意背景
  onGenerateBackground: function() {
    wx.showLoading({
      title: '正在打开生成器...'
    })

    // 生成随机种子
    const randomSeed = Math.floor(Math.random() * 99999) + 1

    setTimeout(() => {
      wx.hideLoading()
      wx.navigateTo({
        url: `/pages/background/generator/index?seed=${randomSeed}&title=将进酒`
      })
    }, 1000)
  },

  onUnload: function() {
    // 页面销毁时清理音频资源
    const { innerAudioContext } = this.data
    if (innerAudioContext) {
      innerAudioContext.destroy()
    }
  }
})