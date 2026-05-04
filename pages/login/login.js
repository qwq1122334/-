// pages/login/login.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    isLogin: true, // true: 登录模式, false: 注册模式
    privacyAgreed: false, // 隐私协议是否同意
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
    // 检查隐私协议是否同意
    if (!this.data.privacyAgreed) {
      wx.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      });
      return;
    }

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
    // 检查隐私协议是否同意
    if (!this.data.privacyAgreed) {
      wx.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      });
      return;
    }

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

  // 微信一键登录
  onWechatLogin(e) {
    // 检查隐私协议是否同意
    if (!this.data.privacyAgreed) {
      wx.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      });
      return;
    }

    // 检查用户是否授权
    if (e.detail.errMsg === 'getUserInfo:fail auth deny') {
      wx.showToast({
        title: '授权失败，请允许微信授权',
        icon: 'none'
      });
      return;
    }

    // 获取用户信息
    const userInfo = e.detail.userInfo;
    if (!userInfo) {
      wx.showToast({
        title: '获取用户信息失败',
        icon: 'none'
      });
      return;
    }

    // 模拟微信登录流程
    wx.showLoading({
      title: '登录中...',
      mask: true
    });

    setTimeout(() => {
      // 检查是否已存在该微信用户
      const users = wx.getStorageSync('users') || [];
      const openid = `wx_${Date.now()}`; // 模拟openid
      let existingUser = users.find(u => u.openid === openid);

      if (!existingUser) {
        // 新建用户
        existingUser = {
          id: Date.now(),
          username: userInfo.nickName,
          password: '', // 微信登录用户不需要密码
          openid: openid,
          avatar: userInfo.avatarUrl,
          nickname: userInfo.nickName,
          registerTime: Date.now(),
          isLoggedIn: true,
          lastLoginTime: Date.now(),
          role: 'user' // 默认普通用户
        };
        users.push(existingUser);
      } else {
        // 更新现有用户信息
        existingUser.avatar = userInfo.avatarUrl;
        existingUser.nickname = userInfo.nickName;
        existingUser.isLoggedIn = true;
        existingUser.lastLoginTime = Date.now();
      }

      // 保存用户信息
      wx.setStorageSync('users', users);
      wx.setStorageSync('currentUser', existingUser);
      wx.setStorageSync('isLoggedIn', true);

      wx.hideLoading();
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
    }, 1000);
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
  },

  // 切换隐私协议同意状态
  togglePrivacyAgreement() {
    this.setData({
      privacyAgreed: !this.data.privacyAgreed
    });
  },

  // 查看用户协议
  viewUserAgreement() {
    wx.navigateTo({
      url: '/pages/agreement/user-agreement'
    });
  },

  // 查看隐私政策
  viewPrivacyPolicy() {
    wx.navigateTo({
      url: '/pages/agreement/privacy-policy'
    });
  }
});

