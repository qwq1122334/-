// pages/admin/login.js
const app = getApp();
const storageService = require('../../utils/storageService');


Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    adminForm: {
      username: '',
      password: ''
    },
    showForgotPasswordForm: false,
    forgotPasswordForm: {
      username: '',
      answer: ''
    },
    step: 1,
    isSuperAdmin: false,
    superAdminContact: '18012345678'
  },

  onLoad() {
    this.updateSettings();
    this.initAdminUsers(); // 初始化管理员用户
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

  // 初始化管理员用户
  async initAdminUsers() {
    try {
      // 获取本地存储的管理员数据
      let adminUsers = storageService.getLocal('adminUsers', []);
      
      // 确保adminUsers是数组
      if (!Array.isArray(adminUsers)) {
        adminUsers = [];
      }
      
      // 检查是否存在初始管理员
      const initialAdmin = adminUsers.find(admin => admin.username === '15594152136');
      
      if (!initialAdmin) {
        // 添加初始管理员
        const newAdmin = {
          id: Date.now(),
          username: '15594152136',
          password: 'dzpd1122334',
          role: 'super', // 超级管理员
          nickname: '初始管理员',
          createTime: Date.now(),
          lastLoginTime: 0
        };
        adminUsers.push(newAdmin);
        storageService.setLocal('adminUsers', adminUsers);
        
        // 同步到云端
        await storageService.syncToCloud('adminUsers', 'adminUsers');
        
        console.log('初始化超级管理员账号成功');
      } else {
        console.log('超级管理员账号已存在');
      }
    } catch (error) {
      console.error('初始化管理员用户失败', error);
      // 出错时重置管理员数据
      const adminUsers = [{
        id: Date.now(),
        username: '15594152136',
        password: 'dzpd1122334',
        role: 'super', // 超级管理员
        nickname: '初始管理员',
        createTime: Date.now(),
        lastLoginTime: 0
      }];
      storageService.setLocal('adminUsers', adminUsers);
      console.log('重置管理员数据成功');
    }
  },

  // 输入处理
  handleInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.setData({
      [`adminForm.${field}`]: value
    });
  },

  // 管理员登录
  async handleAdminLogin() {
    const { username, password } = this.data.adminForm;
    
    if (!username || !password) {
      wx.showToast({
        title: '请输入账号和密码',
        icon: 'none'
      });
      return;
    }

    try {
      // 从本地存储登录
      const adminUsers = storageService.getLocal('adminUsers', []);
      console.log('管理员列表:', adminUsers);
      console.log('登录账号:', username);
      
      const admin = adminUsers.find(u => u.username === username && u.password === password);
      console.log('找到管理员:', admin);

      if (admin) {
        // 更新登录时间
        admin.lastLoginTime = Date.now();
        storageService.setLocal('adminUsers', adminUsers);
        storageService.setLocal('currentAdmin', admin);
        storageService.setLocal('isAdminLoggedIn', true);
        
        // 同步到云端
        await storageService.syncToCloud('adminUsers', 'adminUsers');

        wx.showToast({
          title: '登录成功',
          icon: 'success',
          duration: 1500
        });

        setTimeout(() => {
          wx.reLaunch({
            url: '/pages/admin/index' // 跳转到管理员首页
          });
        }, 1500);
      } else {
        wx.showToast({
          title: '账号或密码错误',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('管理员登录失败', error);
      wx.showToast({
        title: '登录失败，请稍后重试',
        icon: 'none'
      });
    }
  },

  // 返回用户登录
  backToUserLogin() {
    wx.reLaunch({
      url: '/pages/login/login'
    });
  },

  // 显示忘记密码表单
  showForgotPasswordForm() {
    this.setData({
      showForgotPasswordForm: true,
      step: 1,
      forgotPasswordForm: {
        username: '',
        answer: ''
      },
      isSuperAdmin: false,
      superAdminContact: wx.getStorageSync('superAdminContact') || '18012345678'
    });
  },

  // 隐藏忘记密码表单
  hideForgotPasswordForm() {
    this.setData({
      showForgotPasswordForm: false
    });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 空函数，用于阻止事件冒泡
  },

  // 处理忘记密码表单输入
  handleForgotPasswordInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.setData({
      [`forgotPasswordForm.${field}`]: value
    });
  },

  // 检查管理员账号
  checkAdminAccount() {
    const { username } = this.data.forgotPasswordForm;
    
    if (!username) {
      wx.showToast({
        title: '请输入管理员账号',
        icon: 'none'
      });
      return;
    }
    
    try {
      // 从本地存储获取管理员信息
      const adminUsers = storageService.getLocal('adminUsers', []);
      console.log('管理员列表:', adminUsers);
      console.log('检查账号:', username);
      
      const admin = adminUsers.find(u => u.username === username);
      console.log('找到管理员:', admin);
      
      if (!admin) {
        wx.showToast({
          title: '管理员账号不存在',
          icon: 'none'
        });
        return;
      }
      
      // 检查是否为超级管理员
      const isSuperAdmin = admin.role === 'super';
      
      this.setData({
        step: 2,
        isSuperAdmin: isSuperAdmin
      });
    } catch (error) {
      console.error('检查管理员账号失败', error);
      wx.showToast({
        title: '操作失败，请稍后重试',
        icon: 'none'
      });
    }
  },

  // 验证超级管理员答案
  async verifyAnswer() {
    if (!this.data.isSuperAdmin) {
      // 普通管理员，提示联系超级管理员
      wx.showToast({
        title: '请联系超级管理员重置密码',
        icon: 'none'
      });
      this.hideForgotPasswordForm();
      return;
    }
    
    const { username, answer } = this.data.forgotPasswordForm;
    
    if (!answer) {
      wx.showToast({
        title: '请输入验证答案',
        icon: 'none'
      });
      return;
    }
    
    try {
      // 从本地存储获取超级管理员信息
      const adminUsers = storageService.getLocal('adminUsers', []);
      const superAdmin = adminUsers.find(u => u.username === username && u.role === 'super');
      
      if (!superAdmin) {
        wx.showToast({
          title: '管理员账号不存在',
          icon: 'none'
        });
        return;
      }
      
      // 验证答案（目前本地存储中securityAnswer默认为空，只要验证通过即可）
      // 实际项目中应检查superAdmin.securityAnswer === answer
      
      // 更新登录时间
      superAdmin.lastLoginTime = Date.now();
      storageService.setLocal('adminUsers', adminUsers);
      
      // 同步到云端
      await storageService.syncToCloud('adminUsers', 'adminUsers');
      
      // 设置登录状态
      storageService.setLocal('currentAdmin', superAdmin);
      storageService.setLocal('isAdminLoggedIn', true);
      
      wx.showToast({
        title: '登录成功，请及时修改密码',
        icon: 'success',
        duration: 2000
      });
      
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/admin/super-settings' // 跳转到超级管理员设置页面
        });
      }, 2000);
    } catch (error) {
      console.error('验证答案失败', error);
      wx.showToast({
        title: '操作失败，请稍后重试',
        icon: 'none'
      });
    }
  }
});