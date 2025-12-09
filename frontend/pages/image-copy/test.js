// 简单测试文件
console.log('=== 测试文件加载 ===');
console.log('当前页面路径:', getCurrentPages());

Page({
  data: {
    test: 'hello world'
  },

  onLoad() {
    console.log('🚀=== 测试页面onLoad ===');
    console.log('页面数据:', this.data);
  },

  testConsole() {
    console.log('🎯=== 测试console输出 ===');
    console.log('测试成功！');
  },

  testClick() {
    console.log('🔘=== 测试点击事件 ===');
    wx.showToast({
      title: '测试成功',
      icon: 'success'
    });
  }
});