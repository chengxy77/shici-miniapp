// 作者详情页面
Page({
  data: {
    author: null,
    loading: true,
    isFollowing: false,
    representativeWorks: [],
    currentWorks: [],
    currentWorksTab: 'all',
    themeWorks: [],
    authorName: ''
  },

  onLoad: function (options) {
    const name = decodeURIComponent(options.name || '')
    console.log('📱 作者详情页加载，姓名:', name)

    this.setData({ authorName: name })
    this.loadAuthorDetail(name)
  },

  // 加载作者详情
  loadAuthorDetail: function (name) {
    console.log('🔧 开始加载作者详情:', name)
    this.setData({ loading: true })

    // 模拟API请求延迟
    setTimeout(() => {
      this.loadAuthorData(name)
    }, 500)
  },

  // 加载作者数据
  loadAuthorData: function (name) {
    const mockAuthors = {
      '李白': {
        name: '李白',
        dynasty: '唐',
        birth_year: '701年',
        death_year: '762年',
        style: '诗风豪放飘逸，想象丰富，语言流转自然，音律和谐多变。其诗歌充满浪漫主义色彩，表现了对理想人生的追求和现实社会的不满。',
        characteristics: '豪放飘逸、想象丰富、语言自然、音律和谐',
        bio: '李白（701年-762年），字太白，号青莲居士，唐朝伟大的浪漫主义诗人，被后人誉为"诗仙"。其诗风豪放飘逸，想象丰富，语言流转自然，音律和谐多变。李白是中国文学史上最伟大的浪漫主义诗人之一，与杜甫并称"李杜"。',
        titles: ['诗仙', '青莲居士', '谪仙人'],
        works_count: 1000,
        famous_count: 50,
        views_count: 150000,
        likes_count: 12000,
        avatar_url: '/assets/images/authors/libai.jpg',
        style_tags: ['浪漫主义', '豪放', '想象丰富', '语言自然'],
        influence: '李白对后世文学影响深远，其浪漫主义诗风影响了宋代苏轼、陆游等众多诗人。他的诗歌不仅是中华文化的瑰宝，也对世界文学产生了重要影响。',
        legacy: '李白被誉为"诗仙"，是中国古典诗歌的巅峰代表。他的作品体现了盛唐时代的精神风貌，具有永恒的艺术魅力。',
        historical_context: '李白生活在盛唐时期，这是唐朝政治、经济、文化最繁荣的时代。开元盛世的繁荣为文学创作提供了良好的社会环境。',
        related_poets: [
          { name: '杜甫', relation: '并称"李杜"' },
          { name: '王维', relation: '盛唐诗人' },
          { name: '孟浩然', relation: '山水田园诗派' }
        ],
        life_events: [
          { year: '701年', event: '出生于西域碎叶城' },
          { year: '742年', event: '奉诏入京，任翰林供奉' },
          { year: '744年', event: '与杜甫相遇，结为挚友' },
          { year: '755年', event: '安史之乱爆发，流放夜郎' },
          { year: '759年', event: '遇赦，开始晚年漂泊生活' },
          { year: '762年', event: '在安徽当涂病逝' }
        ],
        recommended_books: '《李太白全集》、《李白诗选注》、《李白传》',
        study_tips: '学习李白诗歌要注意理解其浪漫主义特色，把握豪放飘逸的诗歌风格，体会诗人的理想追求和人生态度。'
      },
      '杜甫': {
        name: '杜甫',
        dynasty: '唐',
        birth_year: '712年',
        death_year: '770年',
        style: '诗风沉郁顿挫，语言精练，格律严谨，内容深刻反映社会现实。其诗歌被称为"诗史"，记录了唐代安史之乱前后的社会变迁。',
        characteristics: '沉郁顿挫、语言精练、格律严谨、反映现实',
        bio: '杜甫（712年-770年），字子美，自号少陵野老，唐朝伟大的现实主义诗人，被后人称为"诗圣"。其诗深刻反映了唐代安史之乱时期的社会矛盾和人民疾苦。',
        titles: ['诗圣', '少陵野老', '杜工部'],
        works_count: 1500,
        famous_count: 80,
        views_count: 180000,
        likes_count: 15000,
        avatar_url: '/assets/images/authors/dufu.jpg',
        style_tags: ['现实主义', '沉郁顿挫', '格律严谨', '反映社会'],
        influence: '杜甫被誉为"诗圣"，其现实主义诗风深刻影响了后世文学。他的"诗史"传统影响了白居易等新乐府运动诗人。',
        legacy: '杜甫的诗歌体现了深沉的人道主义精神和强烈的爱国主义情怀，是中国古典诗歌的现实主义高峰。',
        historical_context: '杜甫经历了唐朝由盛转衰的历史过程，安史之乱的亲身经历使他的诗歌具有深刻的历史意义。',
        related_poets: [
          { name: '李白', relation: '并称"李杜"' },
          { name: '白居易', relation: '新乐府运动' },
          { name: '韩愈', relation: '古文运动' }
        ],
        life_events: [
          { year: '712年', event: '出生于河南巩县' },
          { year: '735年', event: '进士及第，开始仕途' },
          { year: '755年', event: '安史之乱爆发，陷入战乱' },
          { year: '759年', event: '弃官入川，开始漂泊生活' },
          { year: '770年', event: '在湘江船上病逝' }
        ],
        recommended_books: '《杜工部集》、《杜甫诗选注》、《杜甫传》',
        study_tips: '学习杜甫诗歌要理解其现实主义特色，关注诗歌的历史背景和社会意义，体会诗人的人道主义精神。'
      },
      '苏轼': {
        name: '苏轼',
        dynasty: '宋',
        birth_year: '1037年',
        death_year: '1101年',
        style: '诗词文赋俱佳，风格豪放旷达，语言清新自然。开创了豪放派词风，对宋代文学影响深远。',
        characteristics: '豪放旷达、清新自然、博学多才、乐观豁达',
        bio: '苏轼（1037年-1101年），字子瞻，号东坡居士，北宋文学家、书法家、画家。是宋代文学最高成就的代表，诗、词、散文、书、画等方面取得很高成就。',
        titles: ['东坡居士', '文忠公', '坡仙'],
        works_count: 2700,
        famous_count: 100,
        views_count: 160000,
        likes_count: 14000,
        avatar_url: '/assets/images/authors/sushi.jpg',
        style_tags: ['豪放派', '旷达', '博学多才', '清新自然'],
        influence: '苏轼开创了豪放派词风，对辛弃疾等词人影响深远。其文风影响了宋代散文发展，书法成就也影响了后世书家。',
        legacy: '苏轼是中国文学史上的全才，其作品体现了宋人的文化精神，具有永恒的艺术价值和文化意义。',
        historical_context: '苏轼生活在北宋文化繁荣时期，经历了王安石变法等重大政治事件，其创作反映了宋代文人的精神世界。',
        related_poets: [
          { name: '辛弃疾', relation: '豪放派词人' },
          { name: '黄庭坚', relation: '江西诗派' },
          { name: '欧阳修', relation: '北宋文坛领袖' }
        ],
        life_events: [
          { year: '1037年', event: '出生于四川眉山' },
          { year: '1057年', event: '进士及第，开始仕途' },
          { year: '1079年', event: '乌台诗案，被贬黄州' },
          { year: '1093年', event: '被贬惠州、儋州' },
          { year: '1101年', event: '在常州病逝' }
        ],
        recommended_books: '《东坡全集》、《苏轼词选注》、《苏轼传》',
        study_tips: '学习苏轼作品要理解其旷达的人生态度，把握豪放与婉约并存的风格，体会宋代文人的文化精神。'
      }
    }

    const author = mockAuthors[name] || {
      name: name,
      dynasty: '未知',
      bio: '暂无详细信息',
      works_count: 0
    }

    // 加载代表作品
    const representativeWorks = this.loadRepresentativeWorks(name)

    this.setData({
      author: author,
      representativeWorks: representativeWorks,
      currentWorks: representativeWorks,
      themeWorks: this.loadThemeWorks(representativeWorks),
      loading: false
    })

    console.log('✅ 作者详情加载成功')
  },

  // 加载代表作品
  loadRepresentativeWorks: function (authorName) {
    const worksByAuthor = {
      '李白': [
        { id: 1, title: '静夜思', content_preview: '床前明月光，疑是地上霜...', theme: '思乡', popularity: 98 },
        { id: 2, title: '将进酒', content_preview: '君不见黄河之水天上来...', theme: '豪放', popularity: 95 },
        { id: 3, title: '望庐山瀑布', content_preview: '日照香炉生紫烟，遥看瀑布挂前川...', theme: '山水', popularity: 92 },
        { id: 4, title: '早发白帝城', content_preview: '朝辞白帝彩云间，千里江陵一日还...', theme: '行旅', popularity: 90 },
        { id: 5, title: '蜀道难', content_preview: '噫吁嚱，危乎高哉！蜀道之难，难于上青天...', theme: '行旅', popularity: 88 },
        { id: 6, title: '月下独酌', content_preview: '花间一壶酒，独酌无相亲...', theme: '抒情', popularity: 85 }
      ],
      '杜甫': [
        { id: 7, title: '春望', content_preview: '国破山河在，城春草木深...', theme: '忧国', popularity: 96 },
        { id: 8, title: '登高', content_preview: '风急天高猿啸哀，渚清沙白鸟飞回...', theme: '登高', popularity: 94 },
        { id: 9, title: '茅屋为秋风所破歌', content_preview: '八月秋高风怒号，卷我屋上三重茅...', theme: '民生', popularity: 91 },
        { id: 10, title: '闻官军收河南河北', content_preview: '剑外忽传收蓟北，初闻涕泪满衣裳...', theme: '爱国', popularity: 89 },
        { id: 11, title: '春夜喜雨', content_preview: '好雨知时节，当春乃发生...', theme: '写景', popularity: 87 },
        { id: 12, title: '石壕吏', content_preview: '暮投石壕村，有吏夜捉人...', theme: '社会', popularity: 85 }
      ],
      '苏轼': [
        { id: 13, title: '水调歌头·明月几时有', content_preview: '明月几时有？把酒问青天...', theme: '咏月', popularity: 97 },
        { id: 14, title: '念奴娇·赤壁怀古', content_preview: '大江东去，浪淘尽，千古风流人物...', theme: '怀古', popularity: 95 },
        { id: 15, title: '定风波', content_preview: '莫听穿林打叶声，何妨吟啸且徐行...', theme: '人生', popularity: 93 },
        { id: 16, title: '江城子·密州出猎', content_preview: '老夫聊发少年狂，左牵黄，右擎苍...', theme: '豪放', popularity: 90 },
        { id: 17, title: '题西林壁', content_preview: '横看成岭侧成峰，远近高低各不同...', theme: '哲理', popularity: 88 },
        { id: 18, title: '饮湖上初晴后雨', content_preview: '水光潋滟晴方好，山色空蒙雨亦奇...', theme: '山水', popularity: 86 }
      ]
    }

    return worksByAuthor[authorName] || []
  },

  // 加载主题分类作品
  loadThemeWorks: function (works) {
    const themeGroups = {}

    works.forEach(work => {
      if (!themeGroups[work.theme]) {
        themeGroups[work.theme] = {
          theme: work.theme,
          icon: this.getThemeIcon(work.theme),
          count: 0,
          sample_poems: []
        }
      }
      themeGroups[work.theme].count++
      if (themeGroups[work.theme].sample_poems.length < 3) {
        themeGroups[work.theme].sample_poems.push(work)
      }
    })

    return Object.values(themeGroups)
  },

  // 获取主题图标
  getThemeIcon: function (theme) {
    const icons = {
      '思乡': '🏠',
      '豪放': '🌊',
      '山水': '⛰️',
      '行旅': '🚶',
      '抒情': '💭',
      '忧国': '🇨🇳',
      '登高': '🏔️',
      '民生': '👥',
      '爱国': '❤️',
      '写景': '🌅',
      '社会': '🏘️',
      '咏月': '🌙',
      '怀古': '🏛️',
      '人生': '🧭',
      '哲理': '💡'
    }
    return icons[theme] || '📚'
  },

  // 切换作品标签页
  switchWorksTab: function (e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ currentWorksTab: tab })

    if (tab === 'famous') {
      const famousWorks = this.data.representativeWorks.filter(work => work.popularity >= 90)
      this.setData({ currentWorks: famousWorks })
    } else if (tab === 'all') {
      this.setData({ currentWorks: this.data.representativeWorks })
    }
  },

  // 点击作品
  onPoemTap: function (e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/poem/detail/index?id=${id}`
    })
  },

  // 预览作品
  onPreviewPoem: function (e) {
    e.stopPropagation()
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/poem/detail/index?id=${id}`
    })
  },

  // 点击主题
  onThemeTap: function (e) {
    const theme = e.currentTarget.dataset.theme
    wx.showToast({
      title: `查看${theme}主题作品`,
      icon: 'none'
    })
  },

  // 点击相关诗人
  onRelatedPoetTap: function (e) {
    const name = e.currentTarget.dataset.name
    wx.navigateTo({
      url: `/pages/author/detail/index?name=${encodeURIComponent(name)}`
    })
  },

  // 切换关注状态
  toggleFollow: function () {
    this.setData({
      isFollowing: !this.data.isFollowing
    })

    wx.showToast({
      title: this.data.isFollowing ? '已关注' : '已取消关注',
      icon: 'success'
    })
  },

  // 分享
  onShare: function () {
    return {
      title: `${this.data.author.name} - ${this.data.author.dynasty}代诗人`,
      path: `/pages/author/detail/index?name=${encodeURIComponent(this.data.authorName)}`,
      imageUrl: this.data.author.avatar_url || '/assets/images/shares/share-author.png'
    }
  },

  // 查看作品集
  onViewCollection: function () {
    wx.showToast({
      title: '作品集功能开发中',
      icon: 'none'
    })
  },

  // 头像加载错误
  onAvatarError: function () {
    console.log('作者头像加载失败')
  },

  // 计算年龄
  getLifeAge: function (birthYear, deathYear) {
    try {
      const birth = parseInt(birthYear.replace(/[^\d]/g, ''))
      const death = parseInt(deathYear.replace(/[^\d]/g, ''))
      return death - birth
    } catch (e) {
      return ''
    }
  },

  onShareAppMessage: function () {
    return this.onShare()
  }
})