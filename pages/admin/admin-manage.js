// pages/admin/admin-manage.js
const app = getApp();
const storageService = require('../../utils/storageService');


Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    adminUsers: [],
    currentAdmin: null,
    showAddForm: false,
    showEditForm: false,
    showResetConfirm: false,
    newAdmin: {
      username: '',
      password: '',
      nickname: '',
      role: 'normal',
      roleIndex: 1
    },
    editingAdmin: {
      id: '',
      username: '',
      password: '',
      nickname: '',
      role: 'normal',
      roleIndex: 1
    },
    roleOptions: ['超级管理员', '普通管理员']
  },

  onLoad() {
    this.updateSettings();
    this.checkAdminLogin();
    this.loadAdminUsers();
  },

  onShow() {
    this.updateSettings();
    this.loadAdminUsers();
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
      wx.reLaunch({
        url: '/pages/admin/login'
      });
      return;
    }
    
    this.setData({
      currentAdmin: currentAdmin
    });
  },

  // 加载管理员列表
  async loadAdminUsers() {
    try {
      // 优先从本地存储加载
      const adminUsers = storageService.getLocal('adminUsers', []);
      this.setData({
        adminUsers: adminUsers
      });
      
      // 尝试从云端同步数据
      await storageService.syncFromCloud('adminUsers', 'adminUsers');
      
      // 再次加载数据，确保最新
      const syncedAdminUsers = storageService.getLocal('adminUsers', []);
      if (syncedAdminUsers.length > 0) {
        this.setData({
          adminUsers: syncedAdminUsers
        });
      }
    } catch (error) {
      console.error('加载管理员列表失败', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 显示添加管理员表单
  showAddAdminForm() {
    this.setData({
      showAddForm: true,
      newAdmin: {
        username: '',
        password: '',
        nickname: '',
        role: 'normal',
        roleIndex: 1
      }
    });
  },

  // 隐藏添加管理员表单
  hideAddAdminForm() {
    this.setData({
      showAddForm: false
    });
  },

  // 显示编辑管理员表单
  showEditAdminForm(e) {
    const admin = e.currentTarget.dataset.admin;
    
    // 超级管理员不能编辑自己的权限
    if (admin.role === 'super') {
      wx.showToast({
        title: '超级管理员权限不可修改',
        icon: 'none'
      });
      return;
    }
    
    this.setData({
      showEditForm: true,
      editingAdmin: {
        id: admin.id,
        username: admin.username,
        password: '', // 密码不显示，修改时才需要输入
        nickname: admin.nickname,
        role: admin.role,
        roleIndex: admin.role === 'super' ? 0 : 1
      }
    });
  },

  // 隐藏编辑管理员表单
  hideEditAdminForm() {
    this.setData({
      showEditForm: false
    });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 空函数，用于阻止事件冒泡
  },

  // 显示数据重置确认模态框
  showResetConfirm() {
    this.setData({
      showResetConfirm: true
    });
  },

  // 隐藏数据重置确认模态框
  hideResetConfirm() {
    this.setData({
      showResetConfirm: false
    });
  },

  // 重置管理员数据
  async resetAdminData() {
    try {
      // 1. 重置本地存储数据
      const defaultSuperAdmin = {
        id: Date.now(),
        username: '15594152136',
        password: 'dzpd1122334',
        role: 'super',
        nickname: '初始管理员',
        createTime: Date.now(),
        lastLoginTime: 0
      };
      
      storageService.setLocal('adminUsers', [defaultSuperAdmin]);
      
      // 2. 同步到云端
      await storageService.syncToCloud('adminUsers', 'adminUsers');
      
      // 3. 重新加载管理员列表
      this.loadAdminUsers();
      
      // 4. 隐藏确认模态框
      this.hideResetConfirm();
      
      // 5. 显示成功提示
      wx.showToast({
        title: '数据重置成功',
        icon: 'success',
        duration: 2000
      });
    } catch (error) {
      console.error('重置管理员数据失败', error);
      wx.showToast({
        title: '重置失败，请稍后重试',
        icon: 'none'
      });
    }
  },

  // 显示删除管理员确认模态框
  showDeleteAdminModal(e) {
    const { id, role } = e.currentTarget.dataset;
    
    if (role === 'super') {
      wx.showToast({
        title: '超级管理员不能删除',
        icon: 'none'
      });
      return;
    }
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该管理员吗？',
      success: (res) => {
        if (res.confirm) {
          this.deleteAdmin(id);
        }
      }
    });
  },

  // 处理管理员输入
  handleAdminInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    if (this.data.showAddForm) {
      this.setData({
        [`newAdmin.${field}`]: value
      });
    } else if (this.data.showEditForm) {
      this.setData({
        [`editingAdmin.${field}`]: value
      });
    }
  },

  // 角色选择变化
  onRoleChange(e) {
    const index = e.detail.value;
    this.setData({
      [`newAdmin.roleIndex`]: index,
      [`newAdmin.role`]: index === 0 ? 'super' : 'normal'
    });
  },

  // 编辑时角色选择变化
  onEditRoleChange(e) {
    const index = e.detail.value;
    this.setData({
      [`editingAdmin.roleIndex`]: index,
      [`editingAdmin.role`]: index === 0 ? 'super' : 'normal'
    });
  },

  // 验证密码是否符合要求：至少6位，包含数字和字母
  validatePassword(password) {
    if (!password) return true; // 密码为空时跳过验证（编辑时不修改密码的情况）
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

  // 添加管理员
  async addAdmin() {
    const { username, password, nickname, role } = this.data.newAdmin;
    
    if (!username || !password || !nickname) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }
    
    // 验证密码
    if (!this.validatePassword(password)) {
      return;
    }
    
    try {
      // 1. 检查账号是否已存在
      const existingLocalAdmins = storageService.getLocal('adminUsers', []);
      if (existingLocalAdmins.find(admin => admin.username === username)) {
        wx.showToast({
          title: '账号已存在',
          icon: 'none'
        });
        return;
      }
      
      // 2. 添加新管理员，默认角色为普通管理员
      const newAdmin = {
        id: Date.now(),
        username: username,
        password: password,
        nickname: nickname,
        role: 'normal',
        createTime: Date.now(),
        lastLoginTime: 0
      };
      
      // 3. 使用本地存储添加
      const adminUsers = storageService.getLocal('adminUsers', []);
      adminUsers.push(newAdmin);
      storageService.setLocal('adminUsers', adminUsers);
      
      // 4. 同步到云端
      await storageService.syncToCloud('adminUsers', 'adminUsers');
      
      wx.showToast({
        title: '添加成功',
        icon: 'success'
      });
      
      this.hideAddAdminForm();
      this.loadAdminUsers();
    } catch (error) {
      console.error('添加管理员失败', error);
      wx.showToast({
        title: '添加失败',
        icon: 'none'
      });
    }
  },

  // 编辑管理员
  async editAdmin() {
    const { id, password, nickname, role } = this.data.editingAdmin;
    
    if (!nickname) {
      wx.showToast({
        title: '请填写昵称',
        icon: 'none'
      });
      return;
    }
    
    // 验证密码（如果有输入的话）
    if (!this.validatePassword(password)) {
      return;
    }
    
    try {
      // 更新数据
      const updateData = {
        nickname: nickname,
        role: role
      };
      
      if (password) {
        updateData.password = password;
      }
      
      // 使用本地存储更新
      const adminUsers = storageService.getLocal('adminUsers', []);
      const adminIndex = adminUsers.findIndex(admin => admin.id === id);
      
      if (adminIndex !== -1) {
        adminUsers[adminIndex] = {
          ...adminUsers[adminIndex],
          ...updateData
        };
        storageService.setLocal('adminUsers', adminUsers);
        
        // 同步到云端
        await storageService.syncToCloud('adminUsers', 'adminUsers');
      }
      
      wx.showToast({
        title: '修改成功',
        icon: 'success'
      });
      
      this.hideEditAdminForm();
      this.loadAdminUsers();
    } catch (error) {
      console.error('修改管理员失败', error);
      wx.showToast({
        title: '修改失败',
        icon: 'none'
      });
    }
  },

  // 删除管理员
  async deleteAdmin(id) {
    try {
      // 使用本地存储删除
      const adminUsers = storageService.getLocal('adminUsers', []);
      const updatedAdminUsers = adminUsers.filter(admin => admin.id !== id);
      storageService.setLocal('adminUsers', updatedAdminUsers);
      
      // 同步到云端
      await storageService.syncToCloud('adminUsers', 'adminUsers');
      
      wx.showToast({
        title: '删除成功',
        icon: 'success'
      });
      
      this.loadAdminUsers();
    } catch (error) {
      console.error('删除管理员失败', error);
      wx.showToast({
        title: '删除失败',
        icon: 'none'
      });
    }
  },

  // 格式化时间
  formatTime(timestamp) {
    const date = new Date(timestamp);
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  }
});