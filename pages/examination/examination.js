// pages/examination/examination.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    appointments: [],
    showAddForm: false,
    formData: {
      project: '',
      date: '',
      time: '',
      notes: ''
    },
    projectOptions: ['常规体检', '血常规', '尿常规', '心电图', 'B超', 'X光', 'CT', '其他']
  },

  onShow() {
    this.updateSettings();
    this.loadAppointments();
  },

  updateSettings() {
    const { fontSize, darkMode } = app.globalData.settings || {};
    this.setData({
      fontSizeClass: `font-size-${fontSize || 'default'}`,
      darkModeClass: darkMode ? 'dark-mode' : ''
    });
  },

  // 加载预约记录
  loadAppointments() {
    const appointments = wx.getStorageSync('examination_appointments') || [];
    // 按日期排序
    appointments.sort((a, b) => {
      const dateA = new Date(a.date + ' ' + a.time);
      const dateB = new Date(b.date + ' ' + b.time);
      return dateA - dateB;
    });
    this.setData({ appointments });
  },

  // 显示添加表单
  showAddForm() {
    this.setData({
      showAddForm: true,
      formData: {
        project: '',
        date: '',
        time: '',
        notes: ''
      }
    });
    this.playVoice('添加预约');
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

  // 项目选择
  handleProjectChange(e) {
    const index = e.detail.value;
    const project = this.data.projectOptions[index];
    this.setData({
      'formData.project': project
    });
  },

  // 保存预约
  saveAppointment() {
    const { project, date, time, notes } = this.data.formData;
    
    if (!project || !date || !time) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }

    const appointment = {
      id: Date.now(),
      project: project,
      date: date,
      time: time,
      notes: notes || '',
      createdAt: Date.now(),
      status: 'pending' // pending, completed, cancelled
    };

    const appointments = wx.getStorageSync('examination_appointments') || [];
    appointments.push(appointment);
    wx.setStorageSync('examination_appointments', appointments);

    this.playVoice('保存成功');
    wx.showToast({
      title: '预约成功',
      icon: 'success'
    });

    this.closeForm();
    this.loadAppointments();
  },

  // 删除预约
  deleteAppointment(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定要删除此预约吗？',
      success: (res) => {
        if (res.confirm) {
          let appointments = wx.getStorageSync('examination_appointments') || [];
          appointments = appointments.filter(a => a.id !== id);
          wx.setStorageSync('examination_appointments', appointments);
          this.loadAppointments();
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

