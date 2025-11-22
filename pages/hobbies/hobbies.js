// pages/hobbies/hobbies.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    hobbies: [{
      name: '舞蹈',
      description: '参加我们每周的舞蹈课。欢迎所有风格！',
      iconText: '💃',
      url: 'https://mp.weixin.qq.com/s/hobby_article_1'
    }, {
      name: '象棋社',
      description: '挑战您的大脑，结交新朋友。',
      iconText: '♟️',
      url: 'https://mp.weixin.qq.com/s/hobby_article_2'
    }, {
      name: '钓鱼',
      description: '和我们的钓鱼小组一起在湖边放松。',
      iconText: '🎣',
      url: 'https://mp.weixin.qq.com/s/hobby_article_3'
    }, {
      name: '广场舞',
      description: '一种锻炼和社交的有趣方式。',
      iconText: '🕺',
      url: 'https://mp.weixin.qq.com/s/hobby_article_4'
    }]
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
  },

  goToHobbyPage(e) {
    const url = e.currentTarget.dataset.url;
    wx.navigateTo({
      url: `/pages/webview/webview?url=${encodeURIComponent(url)}`
    });
  }
});
