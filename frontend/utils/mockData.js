// 模拟数据，用于在没有后端服务时展示
const mockPoems = [
  {
    id: 1,
    title: '静夜思',
    author_name: '李白', // 修改为与后端API一致的字段名
    dynasty_name: '唐',  // 修改为与后端API一致的字段名
    content: '床前明月光，疑是地上霜。举头望明月，低头思故乡。',
    translation: '明亮的月光洒在床前的窗户纸上，好像地上泛起了一层白霜。我禁不住抬起头来，看那天窗外空中的一轮明月，不由得低头沉思，想起远方的家乡。',
    appreciation: '这首诗写的是在寂静的月夜思念家乡的感受。',
    difficulty_level: 1, // 修改为与后端API一致的字段名
    views_count: 1520,
    likes_count: 89,
    favorite_count: 0
  },
  {
    id: 2,
    title: '春晓',
    author_name: '孟浩然',
    dynasty_name: '唐',
    content: '春眠不觉晓，处处闻啼鸟。夜来风雨声，花落知多少。',
    translation: '春日里贪睡不知不觉天已破晓，搅乱我酣眠的是那啁啾的小鸟。昨天夜里风声雨声一直不断，那娇美的春花不知被吹落了多少？',
    appreciation: '这首诗描绘了春天早晨的景象，表达了诗人对春光的喜爱。',
    difficulty_level: 1,
    views_count: 1280,
    likes_count: 76,
    favorite_count: 0
  },
  {
    id: 3,
    title: '登鹳雀楼',
    author_name: '王之涣',
    dynasty_name: '唐',
    content: '白日依山尽，黄河入海流。欲穷千里目，更上一层楼。',
    translation: '夕阳依傍着西山慢慢地沉没，滔滔黄河朝着东海汹涌奔流。若想把千里的风光景物看够，那就要登上更高的一层城楼。',
    appreciation: '这首诗写诗人在登高望远中表现出来的不凡的胸襟抱负，反映了盛唐时期人们积极向上的进取精神。',
    difficulty_level: 2,
    views_count: 980,
    likes_count: 65,
    favorite_count: 0
  },
  {
    id: 4,
    title: '悯农',
    author_name: '李绅',
    dynasty_name: '唐',
    content: '锄禾日当午，汗滴禾下土。谁知盘中餐，粒粒皆辛苦。',
    translation: '盛夏中午，烈日炎炎，农民还在劳作，汗珠滴入泥土。有谁知道我们碗中的米饭，一粒一粒都是农民辛苦劳动得来的呢？',
    appreciation: '这首诗深刻地反映了封建社会农民的艰苦生活，表达了诗人对农民的同情。',
    difficulty_level: 1,
    views_count: 1560,
    likes_count: 92,
    favorite_count: 0
  },
  {
    id: 5,
    title: '江雪',
    author_name: '柳宗元',
    dynasty_name: '唐',
    content: '千山鸟飞绝，万径人踪灭。孤舟蓑笠翁，独钓寒江雪。',
    translation: '所有的山，飞鸟全都断绝；所有的路，不见人影踪迹。江上孤舟，渔翁披蓑戴笠；独自垂钓，不怕冰雪侵袭。',
    appreciation: '这是一幅江乡雪景图。山山是雪，路路皆白。飞鸟绝迹，人踪湮没。遐景苍茫，迩景孤冷。',
    difficulty_level: 3,
    views_count: 860,
    likes_count: 58,
    favorite_count: 0
  }
]

// 模拟API响应
const getMockResponse = (api, params = {}) => {
  return new Promise((resolve, reject) => {
    console.log('🎭 模拟数据响应:', api, params)
    setTimeout(() => {
      switch (api) {
        case '/poems':
          const page = parseInt(params.page) || 1
          const limit = parseInt(params.limit) || 10
          const keyword = params.keyword || ''

          let filteredPoems = mockPoems
          if (keyword) {
            filteredPoems = mockPoems.filter(p =>
              p.title.includes(keyword) ||
              p.author_name.includes(keyword) ||
              p.content.includes(keyword)
            )
          }

          const startIndex = (page - 1) * limit
          const endIndex = startIndex + limit
          const paginatedPoems = filteredPoems.slice(startIndex, endIndex)

          resolve({
            success: true,
            data: {
              poems: paginatedPoems,
              pagination: {
                page: page,
                limit: limit,
                total: filteredPoems.length,
                totalPages: Math.ceil(filteredPoems.length / limit)
              }
            }
          })
          break
        case '/poems/daily/recommend':
          resolve({
            success: true,
            data: mockPoems[Math.floor(Math.random() * mockPoems.length)]
          })
          break
        case '/poems/popular/list':
          resolve({
            success: true,
            data: mockPoems.filter(p => p.difficulty_level <= 2).slice(0, params.limit || 5)
          })
          break
        case '/poems/search':
          const searchKeyword = params.keyword || ''
          const filtered = mockPoems.filter(p =>
            p.title.includes(searchKeyword) ||
            p.author_name.includes(searchKeyword) ||
            p.content.includes(searchKeyword)
          )
          resolve({
            success: true,
            data: filtered.slice(0, params.limit || 10),
            total: filtered.length
          })
          break
        case '/poems/favorites/list':
          resolve({
            success: true,
            data: mockPoems.slice(0, 3)
          })
          break
        case '/learning/stats':
          resolve({
            success: true,
            data: {
              totalPoems: 5,
              learnedPoems: 2,
              studyDays: 7,
              correctRate: 85
            }
          })
          break
        case '/learning/history':
          resolve({
            success: true,
            data: [
              { poem: mockPoems[0], studyTime: '2024-01-15', progress: 100 },
              { poem: mockPoems[1], studyTime: '2024-01-14', progress: 80 }
            ]
          })
          break
        case '/users/leaderboard':
          resolve({
            success: true,
            data: [
              { rank: 1, name: '小明', avatar: '', points: 850 },
              { rank: 2, name: '小红', avatar: '', points: 720 },
              { rank: 3, name: '小华', avatar: '', points: 680 }
            ]
          })
          break
        default:
          // 处理带ID的API
          if (api.startsWith('/poems/')) {
            const id = parseInt(api.split('/')[2])
            console.log('🎭 查找诗词ID:', id)
            const poem = mockPoems.find(p => p.id === id)
            console.log('🔍 找到的诗词:', poem)
            if (poem) {
              resolve({ success: true, data: poem })
            } else {
              console.log('❌ 诗词不存在，返回默认诗词')
              // 返回默认诗词
              const defaultPoem = mockPoems[0] // 返回静夜思作为默认
              resolve({ success: true, data: defaultPoem })
            }
          } else {
            resolve({ success: true, data: {} })
          }
      }
    }, 300) // 模拟网络延迟
  })
}

module.exports = {
  mockPoems,
  getMockResponse
}