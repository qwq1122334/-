// app.js
App({
  onLaunch() {
    // 初始化全局设置
    const settings = wx.getStorageSync('settings') || {
      fontSize: 'default', // 'default', 'large', 'extra-large'
      darkMode: false,
      textToSpeech: true,
      voicePrompt: true, // 语音提示开关
    };
    this.globalData.settings = settings;

    // 监听系统主题变化
    wx.onThemeChange((res) => {
      this.globalData.settings.darkMode = res.theme === 'dark';
      wx.setStorageSync('settings', this.globalData.settings);
    });

    // 延迟检查登录状态，避免页面未加载完成
    // 注意：如果用户正在登录流程中，不要立即检查
    setTimeout(() => {
      this.checkLoginStatus();
    }, 500);
  },

  // 检查登录状态
  checkLoginStatus() {
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    const currentRoute = currentPage ? currentPage.route : '';
    
    // 如果当前在登录页，不需要检查
    if (currentRoute === 'pages/login/login') {
      return;
    }
    
    const isLoggedIn = wx.getStorageSync('isLoggedIn');
    const currentUser = wx.getStorageSync('currentUser');
    
    // 只有在确实未登录时才跳转
    if (!isLoggedIn || !currentUser) {
      // 未登录，跳转到登录页
      wx.reLaunch({
        url: '/pages/login/login'
      });
    }
  },

  globalData: {
    settings: null,
    user: null
  }
})
