// pages/admin/social.js
const app = getApp();
const storageService = require('../../utils/storageService');


Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    activities: [],
    showAddForm: false,
    showEditForm: false,
    newActivity: {
      title: '',
      description: '',
      time: new Date().getTime(),
      location: '',
      maxParticipants: 50
    },
    editingActivity: {
      id: '',
      title: '',
      description: '',
      time: new Date().getTime(),
      location: '',
      maxParticipants: 50,
      currentParticipants: 0,
      status: 'upcoming'
    }
  },

  onLoad() {
    this.updateSettings();
    this.checkAdminLogin();
    this.loadActivities();
  },

  onShow() {
    this.updateSettings();
    this.loadActivities();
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

  // 计算活动状态
  calculateActivityStatus(time) {
    const now = Date.now();
    const activityTime = time;
    
    if (now > activityTime) {
      return 'ended';
    } else if (now + 24 * 60 * 60 * 1000 > activityTime) {
      return 'upcoming';
    } else {
      return 'ongoing';
    }
  },

  // 加载活动列表
  async loadActivities() {
    try {
      // 优先从本地存储加载
      const activities = storageService.getLocal('socialActivities', []);
      
      // 更新活动状态
      activities.forEach(activity => {
        activity.status = this.calculateActivityStatus(activity.time);
      });
      
      // 按时间排序
      activities.sort((a, b) => a.time - b.time);
      
      this.setData({
        activities: activities
      });
      
      // 尝试从云端同步数据
      await storageService.syncFromCloud('socialActivities', 'socialActivities');
      
      // 再次加载数据，确保最新
      const syncedActivities = storageService.getLocal('socialActivities', []);
      if (syncedActivities.length > 0) {
        // 更新活动状态
        syncedActivities.forEach(activity => {
          activity.status = this.calculateActivityStatus(activity.time);
        });
        // 按时间排序
        syncedActivities.sort((a, b) => a.time - b.time);
        this.setData({
          activities: syncedActivities
        });
      }
    } catch (error) {
      console.error('加载活动列表失败', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 显示添加活动表单
  showAddActivityForm() {
    this.setData({
      showAddForm: true,
      newActivity: {
        title: '',
        description: '',
        time: new Date().getTime(),
        location: '',
        maxParticipants: 50
      }
    });
  },

  // 隐藏添加活动表单
  hideAddActivityForm() {
    this.setData({
      showAddForm: false
    });
  },

  // 显示编辑活动表单
  showEditActivityForm(e) {
    const activity = e.currentTarget.dataset.activity;
    this.setData({
      showEditForm: true,
      editingActivity: {
        id: activity.id,
        title: activity.title,
        description: activity.description,
        time: activity.time,
        location: activity.location,
        maxParticipants: activity.maxParticipants,
        currentParticipants: activity.currentParticipants || 0,
        status: activity.status
      }
    });
  },

  // 隐藏编辑活动表单
  hideEditActivityForm() {
    this.setData({
      showEditForm: false
    });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 空函数，用于阻止事件冒泡
  },

  // 显示删除活动确认模态框
  showDeleteActivityModal(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该活动吗？',
      success: (res) => {
        if (res.confirm) {
          this.deleteActivity(id);
        }
      }
    });
  },

  // 处理活动输入
  handleActivityInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    if (this.data.showAddForm) {
      this.setData({
        [`newActivity.${field}`]: value
      });
    } else if (this.data.showEditForm) {
      this.setData({
        [`editingActivity.${field}`]: value
      });
    }
  },

  // 活动时间变化
  onTimeChange(e) {
    this.setData({
      [`newActivity.time`]: e.detail.value
    });
  },

  // 编辑时活动时间变化
  onEditTimeChange(e) {
    this.setData({
      [`editingActivity.time`]: e.detail.value
    });
  },

  // 添加活动
  async addActivity() {
    const { title, description, time, location, maxParticipants } = this.data.newActivity;
    
    if (!title || !description || !location || !maxParticipants) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }
    
    try {
      const newActivity = {
        id: Date.now(),
        title: title,
        description: description,
        time: time,
        location: location,
        maxParticipants: parseInt(maxParticipants),
        currentParticipants: 0,
        createdTime: Date.now()
      };
      
      // 从本地存储加载现有活动
      const activities = storageService.getLocal('socialActivities', []);
      // 添加新活动
      activities.push(newActivity);
      // 保存回本地存储
      storageService.setLocal('socialActivities', activities);
      
      // 同步到云端
      await storageService.syncToCloud('socialActivities', 'socialActivities');
      
      wx.showToast({
        title: '添加成功',
        icon: 'success'
      });
      
      this.hideAddActivityForm();
      this.loadActivities();
    } catch (error) {
      console.error('添加活动失败', error);
      wx.showToast({
        title: '添加失败',
        icon: 'none'
      });
    }
  },

  // 编辑活动
  async editActivity() {
    const { id, title, description, time, location, maxParticipants } = this.data.editingActivity;
    
    if (!title || !description || !location || !maxParticipants) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }
    
    try {
      // 从本地存储加载现有活动
      const activities = storageService.getLocal('socialActivities', []);
      // 找到要编辑的活动
      const activityIndex = activities.findIndex(activity => activity.id === id);
      
      if (activityIndex !== -1) {
        // 更新活动信息
        activities[activityIndex] = {
          ...activities[activityIndex],
          title: title,
          description: description,
          time: time,
          location: location,
          maxParticipants: parseInt(maxParticipants)
        };
        // 保存回本地存储
        storageService.setLocal('socialActivities', activities);
        
        // 同步到云端
        await storageService.syncToCloud('socialActivities', 'socialActivities');
        
        wx.showToast({
          title: '修改成功',
          icon: 'success'
        });
        
        this.hideEditActivityForm();
        this.loadActivities();
      } else {
        wx.showToast({
          title: '活动不存在',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('修改活动失败', error);
      wx.showToast({
        title: '修改失败',
        icon: 'none'
      });
    }
  },

  // 删除活动
  async deleteActivity(id) {
    try {
      // 从本地存储加载现有活动
      const activities = storageService.getLocal('socialActivities', []);
      // 过滤掉要删除的活动
      const updatedActivities = activities.filter(activity => activity.id !== id);
      // 保存回本地存储
      storageService.setLocal('socialActivities', updatedActivities);
      
      // 同步到云端
      await storageService.syncToCloud('socialActivities', 'socialActivities');
      
      wx.showToast({
        title: '删除成功',
        icon: 'success'
      });
      
      this.loadActivities();
    } catch (error) {
      console.error('删除活动失败', error);
      wx.showToast({
        title: '删除失败',
        icon: 'none'
      });
    }
  },

  // 格式化日期时间
  formatDateTime(timestamp) {
    const date = new Date(timestamp);
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  }
});