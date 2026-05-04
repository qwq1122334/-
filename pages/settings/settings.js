// pages/settings/settings.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    settings: {
      fontSize: 'default',
      darkMode: false,
      textToSpeech: true,
      voicePrompt: true
    },
    versionTapCount: 0,
    versionTapTimer: null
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
  },

  // 版本号点击事件 - 连续点击3次进入管理员登录
  onVersionTap() {
    // 清除之前的定时器
    if (this.data.versionTapTimer) {
      clearTimeout(this.data.versionTapTimer);
    }

    // 增加点击计数
    let newTapCount = this.data.versionTapCount + 1;
    this.setData({
      versionTapCount: newTapCount
    });

    // 设置5秒内必须完成3次点击
    const timer = setTimeout(() => {
      this.setData({
        versionTapCount: 0
      });
    }, 5000);

    this.setData({
      versionTapTimer: timer
    });

    // 连续点击3次
    if (newTapCount === 3) {
      wx.showModal({
        title: '管理员入口',
        content: '即将跳转到管理员登录页面，当前用户将被退出登录。',
        showCancel: false,
        success: () => {
          // 清除用户登录状态
          wx.removeStorageSync('isLoggedIn');
          wx.removeStorageSync('currentUser');
          
          // 跳转到管理员登录页面
          wx.reLaunch({
            url: '/pages/admin/login'
          });
        }
      });
      
      // 重置点击计数
      this.setData({
        versionTapCount: 0
      });
      clearTimeout(timer);
    } else if (newTapCount < 3) {
      // 显示点击提示
      wx.showToast({
        title: `点击${3 - newTapCount}次进入管理员模式`,
        icon: 'none',
        duration: 1500
      });
    }
  }
});
