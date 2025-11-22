// pages/service/service.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    services: [],
    showAddForm: false,
    formData: {
      type: '',
      date: '',
      time: '',
      address: '',
      notes: ''
    },
    serviceTypes: ['维修服务', '清洁服务', '护理服务', '其他服务']
  },

  onShow() {
    this.updateSettings();
    this.loadServices();
  },

  updateSettings() {
    const { fontSize, darkMode } = app.globalData.settings || {};
    this.setData({
      fontSizeClass: `font-size-${fontSize || 'default'}`,
      darkModeClass: darkMode ? 'dark-mode' : ''
    });
  },

  // 加载服务预约
  loadServices() {
    const services = wx.getStorageSync('service_appointments') || [];
    services.sort((a, b) => {
      const dateA = new Date(a.date + ' ' + a.time);
      const dateB = new Date(b.date + ' ' + b.time);
      return dateA - dateB;
    });
    this.setData({ services });
  },

  // 显示添加表单
  showAddForm() {
    this.setData({
      showAddForm: true,
      formData: {
        type: '',
        date: '',
        time: '',
        address: '',
        notes: ''
      }
    });
    this.playVoice('添加服务');
  },

  // 关闭表单
  closeForm() {
    this.setData({ showAddForm: false });
  },

  // 输入处理
  handleInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.setData({
      [`formData.${field}`]: value
    });
  },

  // 日期选择
  handleDateChange(e) {
    this.setData({
      'formData.date': e.detail.value
    });
  },

  // 时间选择
  handleTimeChange(e) {
    this.setData({
      'formData.time': e.detail.value
    });
  },

  // 服务类型选择
  handleTypeChange(e) {
    const index = e.detail.value;
    const type = this.data.serviceTypes[index];
    this.setData({
      'formData.type': type
    });
  },

  // 保存服务预约
  saveService() {
    const { type, date, time, address, notes } = this.data.formData;
    
    if (!type || !date || !time) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }

    const service = {
      id: Date.now(),
      type: type,
      date: date,
      time: time,
      address: address || '',
      notes: notes || '',
      createdAt: Date.now(),
      status: 'pending'
    };

    const services = wx.getStorageSync('service_appointments') || [];
    services.push(service);
    wx.setStorageSync('service_appointments', services);

    this.playVoice('保存成功');
    wx.showToast({
      title: '预约成功',
      icon: 'success'
    });

    this.closeForm();
    this.loadServices();
  },

  // 删除服务预约
  deleteService(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定要删除此预约吗？',
      success: (res) => {
        if (res.confirm) {
          let services = wx.getStorageSync('service_appointments') || [];
          services = services.filter(s => s.id !== id);
          wx.setStorageSync('service_appointments', services);
          this.loadServices();
          this.playVoice('已删除');
        }
      }
    });
  },

  // 播放语音提示
  playVoice(text) {
    const settings = app.globalData.settings || {};
    if (settings.voicePrompt !== false) {
      wx.showToast({
        title: text,
        icon: 'none',
        duration: 1000
      });
    }
  }
});

