// pages/login/login.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    isLogin: true, // true: 登录模式, false: 注册模式
    loginForm: {
      username: '',
      password: ''
    },
    registerForm: {
      username: '',
      password: '',
      confirmPassword: ''
    }
  },

  onLoad() {
    this.updateSettings();
  },

  onShow() {
    this.updateSettings();
  },

  updateSettings() {
    const { fontSize, darkMode } = app.globalData.settings || {};
    this.setData({
      fontSizeClass: `font-size-${fontSize || 'default'}`,
      darkModeClass: darkMode ? 'dark-mode' : ''
    });
  },

  // 切换登录/注册模式
  switchMode() {
    this.setData({
      isLogin: !this.data.isLogin,
      loginForm: { username: '', password: '' },
      registerForm: { username: '', password: '', confirmPassword: '' }
    });
  },

  // 输入处理
  handleInput(e) {
    const { form, field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.setData({
      [`${form}.${field}`]: value
    });
  },

  // 登录
  handleLogin() {
    const { username, password } = this.data.loginForm;
    if (!username || !password) {
      wx.showToast({
        title: '请输入用户名和密码',
        icon: 'none'
      });
      return;
    }

    const users = wx.getStorageSync('users') || [];
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
      wx.showToast({
        title: '用户名或密码错误',
        icon: 'none'
      });
      return;
    }

    // 更新登录状态
    user.isLoggedIn = true;
    user.lastLoginTime = Date.now();
    wx.setStorageSync('users', users);
    wx.setStorageSync('currentUser', user);
    wx.setStorageSync('isLoggedIn', true);

    // 播放语音提示
    this.playVoice('登录成功');

    wx.showToast({
      title: '登录成功',
      icon: 'success',
      duration: 1500
    });

    setTimeout(() => {
      wx.reLaunch({
        url: '/pages/index/index'
      });
    }, 1500);
  },

  // 注册
  handleRegister() {
    const { username, password, confirmPassword } = this.data.registerForm;
    
    if (!username || !password || !confirmPassword) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }

    if (password !== confirmPassword) {
      wx.showToast({
        title: '两次密码不一致',
        icon: 'none'
      });
      return;
    }

    if (password.length < 6) {
      wx.showToast({
        title: '密码至少6位',
        icon: 'none'
      });
      return;
    }

    const users = wx.getStorageSync('users') || [];
    if (users.find(u => u.username === username)) {
      wx.showToast({
        title: '用户名已存在',
        icon: 'none'
      });
      return;
    }

    const newUser = {
      id: Date.now(),
      username: username,
      password: password,
      registerTime: Date.now(),
      isLoggedIn: true,
      lastLoginTime: Date.now()
    };

    users.push(newUser);
    wx.setStorageSync('users', users);
    wx.setStorageSync('currentUser', newUser);
    wx.setStorageSync('isLoggedIn', true);

    // 播放语音提示
    this.playVoice('注册成功');

    wx.showToast({
      title: '注册成功',
      icon: 'success',
      duration: 1500
    });

    setTimeout(() => {
      wx.reLaunch({
        url: '/pages/index/index'
      });
    }, 1500);
  },

  // 播放语音提示
  playVoice(text) {
    const settings = app.globalData.settings || {};
    if (settings.voicePrompt !== false) {
      // 使用微信的语音合成（需要插件）或提示
      wx.showToast({
        title: text,
        icon: 'none',
        duration: 1000
      });
    }
  }
});

