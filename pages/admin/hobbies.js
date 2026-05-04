// pages/admin/hobbies.js
const app = getApp();
const storageService = require('../../utils/storageService');


Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    hobbies: [],
    showAddForm: false,
    showEditForm: false,
    newHobby: {
      name: '',
      description: '',
      leader: '',
      contact: '',
      leaderPhone: ''
    },
    editingHobby: {
      id: '',
      name: '',
      description: '',
      leader: '',
      contact: '',
      leaderPhone: '',
      memberCount: 0,
      createdTime: 0
    }
  },

  onLoad() {
    this.updateSettings();
    this.checkAdminLogin();
    this.loadHobbies();
  },

  onShow() {
    this.updateSettings();
    this.loadHobbies();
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

  // 加载兴趣小组列表
  async loadHobbies() {
    try {
      // 优先从本地存储加载
      const hobbies = storageService.getLocal('hobbies', []);
      // 按创建时间倒序排序
      hobbies.sort((a, b) => b.createdTime - a.createdTime);
      this.setData({
        hobbies: hobbies
      });
      
      // 尝试从云端同步数据
      await storageService.syncFromCloud('hobbies', 'hobbies');
      
      // 再次加载数据，确保最新
      const syncedHobbies = storageService.getLocal('hobbies', []);
      if (syncedHobbies.length > 0) {
        syncedHobbies.sort((a, b) => b.createdTime - a.createdTime);
        this.setData({
          hobbies: syncedHobbies
        });
      }
    } catch (error) {
      console.error('加载兴趣小组列表失败', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 显示添加兴趣小组表单
  showAddHobbyForm() {
    this.setData({
      showAddForm: true,
      newHobby: {
        name: '',
        description: '',
        leader: '',
        contact: '',
        leaderPhone: ''
      }
    });
  },

  // 隐藏添加兴趣小组表单
  hideAddHobbyForm() {
    this.setData({
      showAddForm: false
    });
  },

  // 显示编辑兴趣小组表单
  showEditHobbyForm(e) {
    const hobby = e.currentTarget.dataset.hobby;
    this.setData({
      showEditForm: true,
      editingHobby: {
        id: hobby.id,
        name: hobby.name,
        description: hobby.description,
        leader: hobby.leader,
        contact: hobby.contact || '',
        leaderPhone: hobby.leaderPhone || '',
        memberCount: hobby.memberCount || 0,
        createdTime: hobby.createdTime
      }
    });
  },

  // 隐藏编辑兴趣小组表单
  hideEditHobbyForm() {
    this.setData({
      showEditForm: false
    });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 空函数，用于阻止事件冒泡
  },

  // 显示删除兴趣小组确认模态框
  showDeleteHobbyModal(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该兴趣小组吗？',
      success: (res) => {
        if (res.confirm) {
          this.deleteHobby(id);
        }
      }
    });
  },

  // 处理兴趣小组输入
  handleHobbyInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    if (this.data.showAddForm) {
      this.setData({
        [`newHobby.${field}`]: value
      });
    } else if (this.data.showEditForm) {
      this.setData({
        [`editingHobby.${field}`]: value
      });
    }
  },

  // 添加兴趣小组
  async addHobby() {
    const { name, description, leader, contact, leaderPhone } = this.data.newHobby;
    
    if (!name || !description || !leader) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }
    
    try {
      const newHobby = {
        id: Date.now(),
        name: name,
        description: description,
        leader: leader,
        contact: contact,
        leaderPhone: leaderPhone,
        memberCount: 0,
        createdTime: Date.now()
      };
      
      // 从本地存储加载现有兴趣小组
      const hobbies = storageService.getLocal('hobbies', []);
      // 添加新兴趣小组
      hobbies.push(newHobby);
      // 保存回本地存储
      storageService.setLocal('hobbies', hobbies);
      
      // 同步到云端
      await storageService.syncToCloud('hobbies', 'hobbies');
      
      wx.showToast({
        title: '添加成功',
        icon: 'success'
      });
      
      this.hideAddHobbyForm();
      this.loadHobbies();
    } catch (error) {
      console.error('添加兴趣小组失败', error);
      wx.showToast({
        title: '添加失败',
        icon: 'none'
      });
    }
  },

  // 编辑兴趣小组
  async editHobby() {
    const { id, name, description, leader, contact, leaderPhone, memberCount, createdTime } = this.data.editingHobby;
    
    if (!name || !description || !leader) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }
    
    try {
      // 从本地存储加载现有兴趣小组
      const hobbies = storageService.getLocal('hobbies', []);
      // 找到要编辑的兴趣小组
      const hobbyIndex = hobbies.findIndex(hobby => hobby.id === id);
      
      if (hobbyIndex !== -1) {
        // 更新兴趣小组信息
        hobbies[hobbyIndex] = {
          ...hobbies[hobbyIndex],
          name: name,
          description: description,
          leader: leader,
          contact: contact,
          leaderPhone: leaderPhone,
          memberCount: memberCount,
          createdTime: createdTime
        };
        // 保存回本地存储
        storageService.setLocal('hobbies', hobbies);
        
        // 同步到云端
        await storageService.syncToCloud('hobbies', 'hobbies');
        
        wx.showToast({
          title: '修改成功',
          icon: 'success'
        });
        
        this.hideEditHobbyForm();
        this.loadHobbies();
      } else {
        wx.showToast({
          title: '兴趣小组不存在',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('修改兴趣小组失败', error);
      wx.showToast({
        title: '修改失败',
        icon: 'none'
      });
    }
  },

  // 删除兴趣小组
  async deleteHobby(id) {
    try {
      // 从本地存储加载现有兴趣小组
      const hobbies = storageService.getLocal('hobbies', []);
      // 过滤掉要删除的兴趣小组
      const updatedHobbies = hobbies.filter(hobby => hobby.id !== id);
      // 保存回本地存储
      storageService.setLocal('hobbies', updatedHobbies);
      
      // 同步到云端
      await storageService.syncToCloud('hobbies', 'hobbies');
      
      wx.showToast({
        title: '删除成功',
        icon: 'success'
      });
      
      this.loadHobbies();
    } catch (error) {
      console.error('删除兴趣小组失败', error);
      wx.showToast({
        title: '删除失败',
        icon: 'none'
      });
    }
  },

  // 格式化时间
  formatTime(timestamp) {
    const date = new Date(timestamp);
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
  }
});