// pages/admin/super-settings.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    currentAdmin: null,
    superAdminContact: '18012345678', // 默认联系方式
    passwordForm: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    },
    contactForm: {
      newContact: ''
    },
    verificationAnswer: ''
  },

  onLoad() {
    this.updateSettings();
    this.checkAdminLogin();
    this.loadSuperAdminData();
  },

  onShow() {
    this.updateSettings();
    this.loadSuperAdminData();
  },

  updateSettings() {
    const { fontSize, darkMode } = app.globalData.settings || {};
    this.setData({
      fontSizeClass: `font-size-${fontSize || 'default'}`,
      darkModeClass: darkMode ? 'dark-mode' : ''
    });
  },

  // 检查管理员登录状态
  checkAdminLogin() {
    console.log('checkAdminLogin called in super-settings');
    const isAdminLoggedIn = wx.getStorageSync('isAdminLoggedIn');
    const currentAdmin = wx.getStorageSync('currentAdmin');
    
    console.log('isAdminLoggedIn:', isAdminLoggedIn);
    console.log('currentAdmin:', currentAdmin);
    
    if (!isAdminLoggedIn || !currentAdmin) {
      console.log('Not logged in, redirecting to login');
      wx.reLaunch({
        url: '/pages/admin/login'
      });
      return;
    }
    
    // 检查是否为超级管理员
    console.log('Current admin role:', currentAdmin.role);
    if (currentAdmin.role !== 'super') {
      console.log('Not a super admin, redirecting back');
      wx.showToast({
        title: '只有超级管理员可以访问此页面',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
      return;
    }
    
    this.setData({
      currentAdmin: currentAdmin
    });
    console.log('Super admin verified, loading page');
  },

  // 加载超级管理员数据
  loadSuperAdminData() {
    // 获取超级管理员联系方式
    const superAdminContact = wx.getStorageSync('superAdminContact') || '18012345678';
    // 获取验证答案
    const verificationAnswer = wx.getStorageSync('superAdminVerification') || '';
    
    this.setData({
      superAdminContact: superAdminContact,
      verificationAnswer: verificationAnswer
    });
  },

  // 处理密码输入
  handlePasswordInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.setData({
      [`passwordForm.${field}`]: value
    });
  },

  // 处理联系方式输入
  handleContactInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.setData({
      [`contactForm.${field}`]: value
    });
  },

  // 处理验证答案输入
  handleVerificationInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.setData({
      verificationAnswer: value
    });
  },

  // 验证密码是否符合要求：至少6位，包含数字和字母
  validatePassword(password) {
    if (password.length < 6) {
      wx.showToast({
        title: '密码至少需要6位',
        icon: 'none'
      });
      return false;
    }
    if (!/[0-9]/.test(password)) {
      wx.showToast({
        title: '密码需要包含数字',
        icon: 'none'
      });
      return false;
    }
    if (!/[a-zA-Z]/.test(password)) {
      wx.showToast({
        title: '密码需要包含字母',
        icon: 'none'
      });
      return false;
    }
    return true;
  },

  // 更改密码
  changePassword() {
    const { currentPassword, newPassword, confirmPassword } = this.data.passwordForm;
    const currentAdmin = this.data.currentAdmin;
    
    if (!currentPassword || !newPassword || !confirmPassword) {
      wx.showToast({
        title: '请填写完整密码信息',
        icon: 'none'
      });
      return;
    }
    
    // 验证当前密码是否正确
    if (currentPassword !== currentAdmin.password) {
      wx.showToast({
        title: '当前密码输入错误',
        icon: 'none'
      });
      return;
    }
    
    // 验证新密码是否符合要求
    if (!this.validatePassword(newPassword)) {
      return;
    }
    
    // 验证新密码和确认密码是否一致
    if (newPassword !== confirmPassword) {
      wx.showToast({
        title: '两次输入的新密码不一致',
        icon: 'none'
      });
      return;
    }
    
    // 更新密码
    let adminUsers = wx.getStorageSync('adminUsers') || [];
    const adminIndex = adminUsers.findIndex(admin => admin.username === currentAdmin.username);
    
    if (adminIndex !== -1) {
      adminUsers[adminIndex].password = newPassword;
      wx.setStorageSync('adminUsers', adminUsers);
      
      // 更新当前管理员信息
      currentAdmin.password = newPassword;
      wx.setStorageSync('currentAdmin', currentAdmin);
      
      wx.showToast({
        title: '密码更改成功',
        icon: 'success'
      });
      
      // 清空表单
      this.setData({
        passwordForm: {
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }
      });
    }
  },

  // 更改联系方式
  changeContact() {
    const { newContact } = this.data.contactForm;
    
    if (!newContact) {
      wx.showToast({
        title: '请输入新的联系方式',
        icon: 'none'
      });
      return;
    }
    
    // 验证联系方式格式
    if (!/^1[3-9]\d{9}$/.test(newContact)) {
      wx.showToast({
        title: '请输入正确的手机号格式',
        icon: 'none'
      });
      return;
    }
    
    // 保存联系方式
    wx.setStorageSync('superAdminContact', newContact);
    
    wx.showToast({
      title: '联系方式更改成功',
      icon: 'success'
    });
    
    // 更新页面数据
    this.setData({
      superAdminContact: newContact,
      contactForm: {
        newContact: ''
      }
    });
  },

  // 保存验证答案
  saveVerificationAnswer() {
    const { verificationAnswer } = this.data;
    
    if (!verificationAnswer) {
      wx.showToast({
        title: '请输入验证答案',
        icon: 'none'
      });
      return;
    }
    
    // 保存验证答案
    wx.setStorageSync('superAdminVerification', verificationAnswer);
    
    wx.showToast({
      title: '验证答案保存成功',
      icon: 'success'
    });
  }
});