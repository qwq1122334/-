// pages/index/index.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    showReminder: false,
    weather: {
      temperature: '25',
      condition: '晴',
      airQuality: '良'
    },
    announcements: [],
    currentAnnouncementIndex: 0,
    healthAlerts: [],
    menuItems: [{
        title: '社区通知',
        subtitle: '了解最新的社区动态',
        iconText: '📢',
        url: '/pages/notices/notices'
      },
      {
        title: '兴趣小组',
        subtitle: '寻找兴趣相投的朋友',
        iconText: '🎨',
        url: '/pages/hobbies/hobbies'
      },
      {
        title: '健康记录',
        subtitle: '追踪您的血压血糖',
        iconText: '❤️',
        url: '/pages/health/health'
      },
      {
        title: '个人设置',
        subtitle: '调整字体与显示模式',
        iconText: '⚙️',
        url: '/pages/settings/settings'
      }
    ],
    quickActions: [
      {
        title: '记录血压',
        icon: '🩺',
        action: 'recordBP'
      },
      {
        title: '记录血糖',
        icon: '🩸',
        action: 'recordBS'
      },
      {
        title: '今日健康',
        icon: '📊',
        action: 'viewTodayHealth'
      },
      {
        title: '用药提醒',
        icon: '💊',
        action: 'viewMedication'
      }
    ]
  },

  onLoad() {
    this.loadWeather();
    this.loadAnnouncements();
    this.checkHealthAlerts();
  },

  onShow() {
    this.updateSettings();
    this.checkHealthRecordTime();
    this.checkHealthAlerts();
    this.startAnnouncementScroll();
  },

  onHide() {
    if (this.announcementTimer) {
      clearInterval(this.announcementTimer);
      this.announcementTimer = null;
    }
  },

  updateSettings() {
    const {
      fontSize,
      darkMode
    } = app.globalData.settings || {};
    this.setData({
      fontSizeClass: `font-size-${fontSize || 'default'}`,
      darkModeClass: darkMode ? 'dark-mode' : ''
    });
  },

  // 加载天气（模拟数据）
  loadWeather() {
    // 实际项目中应该调用天气API
    // 这里使用模拟数据
    const weather = {
      temperature: '25',
      condition: '晴',
      airQuality: '良'
    };
    this.setData({ weather });
    this.playVoice('首页');
  },

  // 加载公告
  loadAnnouncements() {
    const announcements = wx.getStorageSync('announcements') || [];
    if (announcements.length === 0) {
      // 默认公告
      announcements.push({
        id: 1,
        content: '欢迎使用社区智慧养老小程序'
      });
    }
    this.setData({ announcements });
    this.startAnnouncementScroll();
  },

  // 公告滚动
  startAnnouncementScroll() {
    if (this.announcementTimer) {
      clearInterval(this.announcementTimer);
    }
    if (this.data.announcements.length > 1) {
      this.announcementTimer = setInterval(() => {
        const nextIndex = (this.data.currentAnnouncementIndex + 1) % this.data.announcements.length;
        this.setData({
          currentAnnouncementIndex: nextIndex
        });
      }, 3000);
    }
  },

  // 检查健康异常
  checkHealthAlerts() {
    const records = wx.getStorageSync('health_records') || [];
    const alerts = [];
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    // 检查最近的记录
    const recentRecords = records.filter(r => now - r.timestamp < 7 * oneDay);
    
    recentRecords.forEach(record => {
      if (record.type === 'blood_pressure') {
        if (record.systolic < 90 || record.systolic > 140 || 
            record.diastolic < 60 || record.diastolic > 90) {
          alerts.push({
            type: '血压异常',
            message: `血压值 ${record.systolic}/${record.diastolic} mmHg 超出正常范围`
          });
        }
      } else if (record.type === 'blood_sugar') {
        if (record.sugarType === 'fasting' && (record.sugarLevel < 3.9 || record.sugarLevel > 6.1)) {
          alerts.push({
            type: '血糖异常',
            message: `空腹血糖 ${record.sugarLevel} mmol/L 超出正常范围`
          });
        } else if (record.sugarType === 'postprandial' && record.sugarLevel >= 7.8) {
          alerts.push({
            type: '血糖异常',
            message: `餐后血糖 ${record.sugarLevel} mmol/L 超出正常范围`
          });
        }
      }
    });

    this.setData({ healthAlerts: alerts });
  },

  checkHealthRecordTime() {
    const healthRecords = wx.getStorageSync('health_records') || [];
    if (healthRecords.length > 0) {
      const lastRecordTime = healthRecords[healthRecords.length - 1].timestamp;
      const oneDay = 24 * 60 * 60 * 1000;
      if (Date.now() - lastRecordTime > oneDay) {
        this.setData({
          showReminder: true
        });
      }
    } else {
      this.setData({
        showReminder: true
      });
    }
  },

  closeReminder() {
    this.setData({
      showReminder: false
    });
  },

  navigateToPage(e) {
    const url = e.currentTarget.dataset.url;
    if (!url) {
      wx.showToast({
        title: '页面路径错误',
        icon: 'none'
      });
      return;
    }
    this.playVoice('导航');
    wx.navigateTo({
      url: url,
      fail: (err) => {
        console.error('导航失败:', err);
        wx.showToast({
          title: '页面打开失败',
          icon: 'none'
        });
      }
    });
  },

  // 快捷操作
  handleQuickAction(e) {
    const action = e.currentTarget.dataset.action;
    this.playVoice(action);
    
    switch(action) {
      case 'recordBP':
        wx.navigateTo({
          url: '/pages/health/health?type=bp'
        });
        break;
      case 'recordBS':
        wx.navigateTo({
          url: '/pages/health/health?type=bs'
        });
        break;
      case 'viewTodayHealth':
        wx.switchTab({
          url: '/pages/health/health'
        });
        break;
      case 'viewMedication':
        wx.navigateTo({
          url: '/pages/medication/medication'
        });
        break;
    }
  },

  // 紧急呼叫
  showEmergencyContacts() {
    const contacts = wx.getStorageSync('emergency_contacts') || [];
    if (contacts.length === 0) {
      wx.showModal({
        title: '提示',
        content: '请先在设置中添加紧急联系人',
        showCancel: false,
        success: () => {
          wx.navigateTo({
            url: '/pages/emergency/emergency'
          });
        }
      });
      return;
    }

    const contactNames = contacts.map(c => c.name).join('、');
    wx.showActionSheet({
      itemList: contacts.map(c => `${c.name} (${c.relation})`),
      success: (res) => {
        const contact = contacts[res.tapIndex];
        wx.makePhoneCall({
          phoneNumber: contact.phone,
          success: () => {
            this.playVoice('正在拨打电话');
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
