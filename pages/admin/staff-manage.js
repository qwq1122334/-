// pages/admin/staff-manage.js
const app = getApp();
const storageService = require('../../utils/storageService');

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    staffList: [],
    showAddForm: false,
    showEditForm: false,
    showDeleteConfirm: false,
    currentStaffId: null,
    formData: {
      name: '',
      role: '',
      phone: '',
      avatar: '',
      description: ''
    }
  },

  onLoad() {
    this.updateSettings();
    this.checkAdminLogin();
    this.loadStaffList();
  },

  onShow() {
    this.updateSettings();
    this.loadStaffList();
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
  },

  // 加载服务人员列表
  loadStaffList() {
    try {
      // 优先从本地存储加载
      const staffList = storageService.getLocal('staff_list', []);
      this.setData({
        staffList: staffList
      });
      
      // 尝试从云端同步数据
      this.syncStaffData();
    } catch (error) {
      console.error('加载服务人员列表失败', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 同步服务人员数据
  async syncStaffData() {
    try {
      // 从云端同步数据到本地
      await storageService.syncFromCloud('staffList', 'staff_list');
      
      // 再次加载数据，确保最新
      const syncedStaffList = storageService.getLocal('staff_list', []);
      if (syncedStaffList.length > 0) {
        this.setData({
          staffList: syncedStaffList
        });
      }
    } catch (error) {
      console.error('同步服务人员数据失败', error);
    }
  },

  // 显示添加服务人员表单
  showAddStaffForm() {
    this.setData({
      showAddForm: true,
      showEditForm: false,
      currentStaffId: null,
      formData: {
        name: '',
        role: '',
        phone: '',
        avatar: ''
      }
    });
  },

  // 显示编辑服务人员表单
  editStaff(e) {
    const id = e.currentTarget.dataset.id;
    const staff = this.data.staffList.find(item => item.id === id);
    if (staff) {
      this.setData({
        showEditForm: true,
        showAddForm: false,
        currentStaffId: id,
        formData: {
          name: staff.name,
          role: staff.role,
          phone: staff.phone,
          avatar: staff.avatar,
          description: staff.description || ''
        }
      });
    }
  },

  // 隐藏表单
  hideForm() {
    this.setData({
      showAddForm: false,
      showEditForm: false
    });
  },

  // 显示删除确认
  showDeleteConfirm(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({
      showDeleteConfirm: true,
      currentStaffId: id
    });
  },

  // 隐藏删除确认
  hideDeleteConfirm() {
    this.setData({
      showDeleteConfirm: false,
      currentStaffId: null
    });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 空函数，用于阻止事件冒泡
  },

  // 处理输入
  handleInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.setData({
      [`formData.${field}`]: value
    });
  },

  // 保存服务人员
  async saveStaff() {
    const { name, role, phone, avatar, description } = this.data.formData;
    
    if (!name || !role || !phone) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }

    try {
      let staffList = storageService.getLocal('staff_list', []);
      const staffData = {
        name: name,
        role: role,
        phone: phone,
        avatar: avatar || '👤',
        description: description || ''
      };

      if (this.data.showEditForm) {
        // 编辑模式
        staffList = staffList.map(item => {
          if (item.id === this.data.currentStaffId) {
            return { ...item, ...staffData };
          }
          return item;
        });
      } else {
        // 添加模式
        const newStaff = {
          id: Date.now(),
          ...staffData
        };
        staffList.push(newStaff);
      }

      // 保存到本地存储
      storageService.setLocal('staff_list', staffList);
      
      // 同步到云端
      await storageService.syncToCloud('staffList', 'staff_list');

      wx.showToast({
        title: this.data.showEditForm ? '修改成功' : '添加成功',
        icon: 'success'
      });

      this.hideForm();
      this.loadStaffList();
    } catch (error) {
      console.error('保存服务人员失败', error);
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      });
    }
  },

  // 删除服务人员
  async deleteStaff() {
    try {
      let staffList = storageService.getLocal('staff_list', []);
      staffList = staffList.filter(item => item.id !== this.data.currentStaffId);
      
      // 保存到本地存储
      storageService.setLocal('staff_list', staffList);
      
      // 同步到云端
      await storageService.syncToCloud('staffList', 'staff_list');

      wx.showToast({
        title: '删除成功',
        icon: 'success'
      });

      this.hideDeleteConfirm();
      this.loadStaffList();
    } catch (error) {
      console.error('删除服务人员失败', error);
      wx.showToast({
        title: '删除失败',
        icon: 'none'
      });
    }
  }
});