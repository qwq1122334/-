// pages/admin/index.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    currentAdmin: null
  },

  onLoad() {
    this.updateSettings();
    this.checkAdminLogin();
  },

  onShow() {
    this.updateSettings();
    this.checkAdminLogin();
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
    const isAdminLoggedIn = wx.getStorageSync('isAdminLoggedIn');
    const currentAdmin = wx.getStorageSync('currentAdmin');
    
    if (!isAdminLoggedIn || !currentAdmin) {
      // 未登录，跳转到管理员登录页
      wx.reLaunch({
        url: '/pages/admin/login'
      });
      return;
    }
    
    this.setData({
      currentAdmin: currentAdmin
    });
  },

  // 退出登录
  handleLogout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出管理员登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除管理员登录状态
          wx.removeStorageSync('isAdminLoggedIn');
          wx.removeStorageSync('currentAdmin');
          
          wx.showToast({
            title: '已退出登录',
            icon: 'success'
          });
          
          setTimeout(() => {
            wx.reLaunch({
              url: '/pages/admin/login'
            });
          }, 1500);
        }
      }
    });
  },

  // 导航到社区通知管理
  navigateToNotices() {
    wx.navigateTo({
      url: '/pages/admin/notices'
    });
  },

  // 导航到兴趣小组管理
  navigateToHobbies() {
    wx.navigateTo({
      url: '/pages/admin/hobbies'
    });
  },

  // 导航到互动广场管理
  navigateToSocial() {
    wx.navigateTo({
      url: '/pages/admin/social'
    });
  },

  // 导航到管理员管理（仅超级管理员）
  navigateToAdminManage() {
    if (this.data.currentAdmin.role === 'super') {
      wx.navigateTo({
        url: '/pages/admin/admin-manage'
      });
    }
  },

  // 导航到超级管理员设置页面
  navigateToSuperSettings() {
    console.log('navigateToSuperSettings called');
    console.log('Current admin role:', this.data.currentAdmin.role);
    if (this.data.currentAdmin.role === 'super') {
      console.log('Navigating to super-settings');
      wx.navigateTo({
        url: '/pages/admin/super-settings',
        success: function(res) {
          console.log('Navigation success:', res);
        },
        fail: function(res) {
          console.log('Navigation failed:', res);
        }
      });
    } else {
      console.log('Not a super admin');
    }
  },

  // 导航到社区服务人员管理页面
  navigateToStaffManage() {
    wx.navigateTo({
      url: '/pages/admin/staff-manage'
    });
  }
});