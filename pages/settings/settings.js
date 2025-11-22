// pages/settings/settings.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    settings: {
      fontSize: 'default',
      darkMode: false,
      textToSpeech: true
    }
  },

  onShow() {
    this.loadSettings();
  },

  loadSettings() {
    const settings = app.globalData.settings;
    this.setData({
      settings: settings,
      fontSizeClass: `font-size-${settings.fontSize}`,
      darkModeClass: settings.darkMode ? 'dark-mode' : ''
    });
  },

  setFontSize(e) {
    const size = e.currentTarget.dataset.size;
    this.updateSetting('fontSize', size);
  },

  toggleDarkMode(e) {
    const value = e.detail.value;
    this.updateSetting('darkMode', value);
  },

  toggleTextToSpeech(e) {
    const value = e.detail.value;
    this.updateSetting('textToSpeech', value);
  },

  toggleVoicePrompt(e) {
    const value = e.detail.value;
    this.updateSetting('voicePrompt', value);
  },

  navigateToPage(e) {
    const url = e.currentTarget.dataset.url;
    wx.navigateTo({
      url: url
    });
  },

  updateSetting(key, value) {
    let settings = this.data.settings;
    settings[key] = value;
    
    // 更新全局数据和本地存储
    app.globalData.settings = settings;
    wx.setStorageSync('settings', settings);

    // 更新当前页面的显示
    this.loadSettings();
  }
});
