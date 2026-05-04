// pages/admin/notices.js
const app = getApp();
const storageService = require('../../utils/storageService');


Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    notices: [],
    showAddForm: false,
    showEditForm: false,
    newNotice: {
      title: '',
      content: '',
      publishTime: new Date().getTime(),
      priority: 'medium',
      priorityIndex: 1,
      receiver: 'all',
      receiverIndex: 0
    },
    editingNotice: {
      id: '',
      title: '',
      content: '',
      publishTime: new Date().getTime(),
      priority: 'medium',
      priorityIndex: 1,
      receiver: 'all',
      receiverIndex: 0
    },
    priorityOptions: ['高', '中', '低'],
    priorityValues: ['high', 'medium', 'low'],
    receiverOptions: ['全体居民', '60岁以上', '70岁以上', '80岁以上'],
    receiverValues: ['all', '60+', '70+', '80+']
  },

  onLoad() {
    this.updateSettings();
    this.checkAdminLogin();
    this.loadNotices();
  },

  onShow() {
    this.updateSettings();
    this.loadNotices();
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

  // 加载通知列表
  async loadNotices() {
    try {
      // 优先从本地存储加载
      const notices = storageService.getLocal('notices', []);
      // 按发布时间倒序排序
      notices.sort((a, b) => b.publishTime - a.publishTime);
      this.setData({
        notices: notices
      });
      
      // 尝试从云端同步数据
      await storageService.syncFromCloud('notices', 'notices');
      
      // 再次加载数据，确保最新
      const syncedNotices = storageService.getLocal('notices', []);
      if (syncedNotices.length > 0) {
        syncedNotices.sort((a, b) => b.publishTime - a.publishTime);
        this.setData({
          notices: syncedNotices
        });
      }
    } catch (error) {
      console.error('加载通知列表失败', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 显示添加通知表单
  showAddNoticeForm() {
    this.setData({
      showAddForm: true,
      newNotice: {
        title: '',
        content: '',
        publishTime: new Date().getTime(),
        priority: 'medium',
        priorityIndex: 1,
        receiver: 'all',
        receiverIndex: 0
      }
    });
  },

  // 隐藏添加通知表单
  hideAddNoticeForm() {
    this.setData({
      showAddForm: false
    });
  },

  // 显示编辑通知表单
  showEditNoticeForm(e) {
    const notice = e.currentTarget.dataset.notice;
    this.setData({
      showEditForm: true,
      editingNotice: {
        id: notice.id,
        title: notice.title,
        content: notice.content,
        publishTime: notice.publishTime,
        priority: notice.priority,
        priorityIndex: this.data.priorityValues.indexOf(notice.priority),
        receiver: notice.receiver,
        receiverIndex: this.data.receiverValues.indexOf(notice.receiver)
      }
    });
  },

  // 隐藏编辑通知表单
  hideEditNoticeForm() {
    this.setData({
      showEditForm: false
    });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 空函数，用于阻止事件冒泡
  },

  // 显示删除通知确认模态框
  showDeleteNoticeModal(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该通知吗？',
      success: (res) => {
        if (res.confirm) {
          this.deleteNotice(id);
        }
      }
    });
  },

  // 处理通知输入
  handleNoticeInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    
    if (this.data.showAddForm) {
      this.setData({
        [`newNotice.${field}`]: value
      });
    } else if (this.data.showEditForm) {
      this.setData({
        [`editingNotice.${field}`]: value
      });
    }
  },



  // 优先级变化
  onPriorityChange(e) {
    const index = e.detail.value;
    this.setData({
      [`newNotice.priorityIndex`]: index,
      [`newNotice.priority`]: this.data.priorityValues[index]
    });
  },

  // 编辑时优先级变化
  onEditPriorityChange(e) {
    const index = e.detail.value;
    this.setData({
      [`editingNotice.priorityIndex`]: index,
      [`editingNotice.priority`]: this.data.priorityValues[index]
    });
  },

  // 接收人群变化
  onReceiverChange(e) {
    const index = e.detail.value;
    this.setData({
      [`newNotice.receiverIndex`]: index,
      [`newNotice.receiver`]: this.data.receiverValues[index]
    });
  },

  // 编辑时接收人群变化
  onEditReceiverChange(e) {
    const index = e.detail.value;
    this.setData({
      [`editingNotice.receiverIndex`]: index,
      [`editingNotice.receiver`]: this.data.receiverValues[index]
    });
  },

  // 添加通知
  async addNotice() {
    const { title, content, publishTime, priority, receiver } = this.data.newNotice;
    
    if (!title || !content) {
      wx.showToast({
        title: '请填写标题和内容',
        icon: 'none'
      });
      return;
    }
    
    try {
      const newNotice = {
        id: Date.now(),
        title: title,
        content: content,
        publishTime: publishTime,
        priority: priority,
        receiver: receiver
      };
      
      // 从本地存储加载现有通知
      const notices = storageService.getLocal('notices', []);
      // 添加新通知
      notices.push(newNotice);
      // 保存回本地存储
      storageService.setLocal('notices', notices);
      
      // 同步到云端
      await storageService.syncToCloud('notices', 'notices');
      
      wx.showToast({
        title: '添加成功',
        icon: 'success'
      });
      
      this.hideAddNoticeForm();
      this.loadNotices();
    } catch (error) {
      console.error('添加通知失败', error);
      wx.showToast({
        title: '添加失败',
        icon: 'none'
      });
    }
  },

  // 编辑通知
  async editNotice() {
    const { id, title, content, publishTime, priority, receiver } = this.data.editingNotice;
    
    if (!title || !content) {
      wx.showToast({
        title: '请填写标题和内容',
        icon: 'none'
      });
      return;
    }
    
    try {
      // 从本地存储加载现有通知
      const notices = storageService.getLocal('notices', []);
      // 找到要编辑的通知
      const noticeIndex = notices.findIndex(notice => notice.id === id);
      
      if (noticeIndex !== -1) {
        // 更新通知信息
        notices[noticeIndex] = {
          ...notices[noticeIndex],
          title: title,
          content: content,
          publishTime: publishTime,
          priority: priority,
          receiver: receiver
        };
        // 保存回本地存储
        storageService.setLocal('notices', notices);
        
        // 同步到云端
        await storageService.syncToCloud('notices', 'notices');
        
        wx.showToast({
          title: '修改成功',
          icon: 'success'
        });
        
        this.hideEditNoticeForm();
        this.loadNotices();
      } else {
        wx.showToast({
          title: '通知不存在',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('修改通知失败', error);
      wx.showToast({
        title: '修改失败',
        icon: 'none'
      });
    }
  },

  // 删除通知
  async deleteNotice(id) {
    try {
      // 从本地存储加载现有通知
      const notices = storageService.getLocal('notices', []);
      // 过滤掉要删除的通知
      const updatedNotices = notices.filter(notice => notice.id !== id);
      // 保存回本地存储
      storageService.setLocal('notices', updatedNotices);
      
      // 同步到云端
      await storageService.syncToCloud('notices', 'notices');
      
      wx.showToast({
        title: '删除成功',
        icon: 'success'
      });
      
      this.loadNotices();
    } catch (error) {
      console.error('删除通知失败', error);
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