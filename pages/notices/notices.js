// pages/notices/notices.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    notices: [],
    isSpeaking: false,
    textToSpeechEnabled: true
  },

  onLoad(options) {
    this.loadNotices();
  },

  loadNotices() {
    let notices = wx.getStorageSync('notices') || [];
    // 按发布时间倒序排序
    notices.sort((a, b) => b.publishTime - a.publishTime);
    this.setData({
      notices: notices
    });
  },

  onShow() {
    const {
      fontSize,
      darkMode,
      textToSpeech
    } = app.globalData.settings;
    this.setData({
      fontSizeClass: `font-size-${fontSize}`,
      darkModeClass: darkMode ? 'dark-mode' : '',
      textToSpeechEnabled: textToSpeech
    });
  },

  onHide() {
    this.stopSpeak();
  },
  onUnload() {
    this.stopSpeak();
  },

  // 语音朗读功能
  speak(e) {
    if (!this.data.textToSpeechEnabled) return;
    const {
      title,
      summary
    } = e.currentTarget.dataset;
    const text = `${title}。${summary}`;

    if (this.data.isSpeaking) {
      this.stopSpeak();
      return;
    }

    this.setData({
      isSpeaking: true
    });
    
    // 注意：微信小程序语音合成API需要申请插件或使用付费服务。
    // 这里使用一个简单的提示作为替代，说明功能意图。
    wx.showToast({
      title: '正在朗读内容...',
      icon: 'none',
      duration: 2000
    });
    
    // 模拟朗读结束
    setTimeout(() => {
      this.setData({
        isSpeaking: false
      });
    }, 5000);
  },

  stopSpeak() {
    // 停止朗读的逻辑
    this.setData({
      isSpeaking: false
    });
  },

  // 格式化时间
  formatTime(timestamp) {
    const date = new Date(timestamp);
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  }
});
