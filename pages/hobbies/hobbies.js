// pages/hobbies/hobbies.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    hobbies: []
  },

  onLoad() {
    this.loadHobbies();
  },

  onShow() {
    const {
      fontSize,
      darkMode
    } = app.globalData.settings;
    this.setData({
      fontSizeClass: `font-size-${fontSize}`,
      darkModeClass: darkMode ? 'dark-mode' : ''
    });
    this.loadHobbies();
  },

  // 加载兴趣小组列表
  loadHobbies() {
    let hobbies = wx.getStorageSync('hobbies') || [];
    // 为每个兴趣小组添加默认图标
    hobbies = hobbies.map(hobby => ({
      ...hobby,
      iconText: hobby.iconText || '👥'
    }));
    this.setData({
      hobbies: hobbies
    });
  }
});
