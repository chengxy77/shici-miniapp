Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 当前页码
    current: {
      type: Number,
      value: 1
    },
    // 总页数
    total: {
      type: Number,
      value: 0
    },
    // 每页显示数量
    pageSize: {
      type: Number,
      value: 10
    },
    // 是否显示上一页/下一页按钮
    showPrevNext: {
      type: Boolean,
      value: true
    },
    // 是否显示首页/末页按钮
    showFirstLast: {
      type: Boolean,
      value: false
    },
    // 显示的页码范围（当前页前后显示的页码数量）
    showRange: {
      type: Number,
      value: 2
    },
    // 简化模式（只显示上一页/下一页）
    simple: {
      type: Boolean,
      value: false
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    pages: [] // 要显示的页码数组
  },

  /**
   * 属性监听器
   */
  observers: {
    'current, total, showRange, simple': function(current, total, showRange, simple) {
      this.generatePages(current, total, showRange, simple)
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {
    // 生成要显示的页码数组
    generatePages(current, total, showRange, simple) {
      if (simple || total <= 1) {
        this.setData({ pages: [] })
        return
      }

      const pages = []
      const range = Math.min(showRange, 5) // 最大显示范围

      // 计算起始页码
      let start = Math.max(1, current - range)
      let end = Math.min(total, current + range)

      // 确保显示足够数量的页码
      if (end - start < 2 * range) {
        if (start === 1) {
          end = Math.min(total, start + 2 * range)
        } else if (end === total) {
          start = Math.max(1, end - 2 * range)
        }
      }

      // 生成页码数组
      for (let i = start; i <= end; i++) {
        pages.push(i)
      }

      this.setData({ pages })
    },

    // 点击页码
    onPageTap(e) {
      const page = parseInt(e.currentTarget.dataset.page)
      if (page !== this.properties.current) {
        this.triggerEvent('change', { page })
      }
    },

    // 点击上一页
    onPrevTap() {
      if (this.properties.current > 1) {
        this.triggerEvent('change', { page: this.properties.current - 1 })
      }
    },

    // 点击下一页
    onNextTap() {
      if (this.properties.current < this.properties.total) {
        this.triggerEvent('change', { page: this.properties.current + 1 })
      }
    },

    // 点击首页
    onFirstTap() {
      if (this.properties.current !== 1) {
        this.triggerEvent('change', { page: 1 })
      }
    },

    // 点击末页
    onLastTap() {
      if (this.properties.current !== this.properties.total) {
        this.triggerEvent('change', { page: this.properties.total })
      }
    }
  }
})