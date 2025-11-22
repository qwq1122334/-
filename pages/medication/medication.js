// pages/medication/medication.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    medications: [],
    showAddForm: false,
    formData: {
      name: '',
      time: '',
      frequency: '1', // 每日几次
      dosage: '1', // 每次几片
      notes: ''
    },
    reminderTimes: []
  },

  onLoad() {
    this.updateSettings();
    this.loadMedications();
    this.checkReminders();
  },

  onShow() {
    this.updateSettings();
    this.loadMedications();
    this.checkReminders();
  },

  updateSettings() {
    const { fontSize, darkMode } = app.globalData.settings || {};
    this.setData({
      fontSizeClass: `font-size-${fontSize || 'default'}`,
      darkModeClass: darkMode ? 'dark-mode' : ''
    });
  },

  // 加载用药记录
  loadMedications() {
    const medications = wx.getStorageSync('medications') || [];
    // 为每个用药项添加今日是否已服用的标记
    const today = new Date().toDateString();
    const medicationsWithStatus = medications.map(item => {
      return {
        ...item,
        isTakenToday: item.takenDates && item.takenDates.includes(today)
      };
    });
    this.setData({ medications: medicationsWithStatus });
    this.scheduleReminders();
  },

  // 显示添加表单
  showAddForm() {
    this.setData({
      showAddForm: true,
      formData: {
        name: '',
        time: '',
        frequency: '1',
        dosage: '1',
        notes: ''
      }
    });
    this.playVoice('添加用药');
  },

  // 关闭表单
  closeForm() {
    this.setData({ showAddForm: false });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 阻止事件冒泡，防止点击表单内容时关闭表单
  },

  // 输入处理
  handleInput(e) {
    const { field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.setData({
      [`formData.${field}`]: value
    });
  },

  // 时间选择
  handleTimeChange(e) {
    this.setData({
      'formData.time': e.detail.value
    });
  },

  // 保存用药记录
  saveMedication() {
    const { name, time, frequency, dosage, notes } = this.data.formData;
    
    if (!name || !time) {
      wx.showToast({
        title: '请填写药品名称和用药时间',
        icon: 'none'
      });
      return;
    }

    const medication = {
      id: Date.now(),
      name: name,
      time: time,
      frequency: parseInt(frequency) || 1,
      dosage: parseInt(dosage) || 1,
      notes: notes || '',
      createdAt: Date.now(),
      isActive: true
    };

    const medications = wx.getStorageSync('medications') || [];
    medications.push(medication);
    wx.setStorageSync('medications', medications);

    this.playVoice('保存成功');
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });

    this.closeForm();
    this.loadMedications();
  },

  // 标记已服用
  markTaken(e) {
    const id = e.currentTarget.dataset.id;
    const medications = wx.getStorageSync('medications') || [];
    const medication = medications.find(m => m.id === id);
    
    if (medication) {
      const today = new Date().toDateString();
      if (!medication.takenDates) {
        medication.takenDates = [];
      }
      
      if (!medication.takenDates.includes(today)) {
        medication.takenDates.push(today);
        wx.setStorageSync('medications', medications);
        this.loadMedications();
        
        this.playVoice('已标记');
        wx.showToast({
          title: '已标记为已服用',
          icon: 'success'
        });
      } else {
        wx.showToast({
          title: '今天已标记',
          icon: 'none'
        });
      }
    }
  },

  // 删除用药记录
  deleteMedication(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定要删除此用药记录吗？',
      success: (res) => {
        if (res.confirm) {
          let medications = wx.getStorageSync('medications') || [];
          medications = medications.filter(m => m.id !== id);
          wx.setStorageSync('medications', medications);
          this.loadMedications();
          this.playVoice('已删除');
        }
      }
    });
  },

  // 安排提醒
  scheduleReminders() {
    const medications = wx.getStorageSync('medications') || [];
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    medications.forEach(med => {
      if (!med.isActive) return;
      
      const [hour, minute] = med.time.split(':').map(Number);
      const reminderTime = hour * 60 + minute;
      
      // 计算下次提醒时间
      const reminderDate = new Date();
      reminderDate.setHours(hour, minute, 0, 0);
      
      if (reminderTime <= currentTime) {
        reminderDate.setDate(reminderDate.getDate() + 1);
      }
      
      // 存储提醒时间
      const reminderKey = `medication_reminder_${med.id}`;
      wx.setStorageSync(reminderKey, reminderDate.getTime());
    });
  },

  // 检查提醒
  checkReminders() {
    const medications = wx.getStorageSync('medications') || [];
    const now = Date.now();
    
    medications.forEach(med => {
      if (!med.isActive) return;
      
      const reminderKey = `medication_reminder_${med.id}`;
      const reminderTime = wx.getStorageSync(reminderKey);
      
      if (reminderTime && now >= reminderTime && now < reminderTime + 60000) {
        // 显示提醒
        wx.showModal({
          title: '用药提醒',
          content: `该服用 ${med.name} 了，每次 ${med.dosage} 片`,
          showCancel: false,
          confirmText: '知道了',
          success: () => {
            // 标记为已提醒，设置下次提醒
            const nextReminder = reminderTime + 24 * 60 * 60 * 1000;
            wx.setStorageSync(reminderKey, nextReminder);
          }
        });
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

