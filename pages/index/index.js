// pages/index/index.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    showReminder: false,
    searchText: '',
    filteredItems: [],
    searchResults: [],
    showSearchResult: false,
    hasNotification: true, // 是否有未读通知
    currentAnnouncementIndex: 0,
    // 菜单项数据，用于搜索
    menuItems: [
      {
        title: '社区通知',
        subtitle: '了解最新的社区动态',
        url: '/pages/notices/notices',
        iconText: '📢',
        type: 'menu',
        tabBar: false
      },
      {
        title: '兴趣小组',
        subtitle: '寻找兴趣相投的朋友',
        url: '/pages/hobbies/hobbies',
        iconText: '🎨',
        type: 'menu',
        tabBar: false
      },
      {
        title: '健康记录',
        subtitle: '追踪您的血压血糖',
        url: '/pages/health/health',
        iconText: '❤️',
        type: 'menu',
        tabBar: false
      },
      {
        title: '个人设置',
        subtitle: '调整字体与显示模式',
        url: '/pages/settings/settings',
        iconText: '⚙️',
        type: 'menu',
        tabBar: false
      }
    ],
    // 活动列表数据
    activities: [
      {
        id: 1,
        title: '重阳节文艺汇演',
        date: '10月23日 9:00-11:30',
        location: '社区活动中心',
        type: '文化活动',
        image: '/images/performance.svg',
        countdown: '剩余2天',
        backgroundColor: '#FFE4E1'
      },
      {
        id: 2,
        title: '冬季健康养生讲座',
        date: '10月25日 14:00-15:30',
        location: '社区会议室',
        type: '健康讲座',
        image: '/images/health_lecture.svg',
        countdown: '剩余4天',
        backgroundColor: '#E6F7FF'
      },
      {
        id: 3,
        title: '社区太极拳教学',
        date: '每日 7:00-8:00',
        location: '社区广场',
        type: '体育活动',
        image: '/images/taiji.svg',
        countdown: '每天进行',
        backgroundColor: '#F0FFF0'
      }
    ],
    // 社区服务人员数据（初始为空，将在onLoad中加载）
    staffList: [],
    quickActions: [
      {
        title: '记录血压',
        icon: '🩺',
        action: 'recordBP',
        url: '/pages/health/health?type=bp',
        subtitle: '快速记录血压数据',
        type: 'quick',
        iconText: '🩺'
      },
      {
        title: '记录血糖',
        icon: '🩸',
        action: 'recordBS',
        url: '/pages/health/health?type=bs',
        subtitle: '快速记录血糖数据',
        type: 'quick',
        iconText: '🩸'
      },
      {
        title: '今日健康',
        icon: '📊',
        action: 'viewTodayHealth',
        url: '/pages/health/health',
        tabBar: false,
        subtitle: '查看今日健康数据',
        type: 'quick',
        iconText: '📊'
      },
      {
        title: '用药提醒',
        icon: '💊',
        action: 'viewMedication',
        url: '/pages/medication/medication',
        subtitle: '查看和管理用药提醒',
        type: 'quick',
        iconText: '💊'
      }
    ]
  },

  onLoad() {
    this.loadWeather();
    this.loadAnnouncements();
    this.checkHealthAlerts();
    this.loadStaffList();
    // 初始化所有可搜索项
    this.setData({
      filteredItems: []
    });
  },
  
  onShow() {
    this.loadStaffList();
  },
  
  // 加载社区服务人员列表
  loadStaffList() {
    let staffList = app.globalData.staffList || [];
    
    // 如果全局数据中没有，从本地存储获取
    if (staffList.length === 0) {
      staffList = wx.getStorageSync('staff_list') || [];
    }
    
    // 如果本地存储也没有，使用默认数据初始化
    if (staffList.length === 0) {
      staffList = [
        {
          id: 1,
          name: '李护士',
          avatar: '👩‍⚕️',
          role: '护理人员',
          phone: '15594152137'
        },
        {
          id: 2,
          name: '王医生',
          avatar: '👨‍⚕️',
          role: '社区医生',
          phone: '15594152138'
        },
        {
          id: 3,
          name: '张志愿者',
          avatar: '👨‍💼',
          role: '志愿者',
          phone: '15594152139'
        }
      ];
      // 保存到本地存储和全局数据
      wx.setStorageSync('staff_list', staffList);
      app.globalData.staffList = staffList;
    }
    
    this.setData({ staffList });
  },

  // 处理搜索输入
  onSearchInput(e) {
    const searchText = e.detail.value;
    this.setData({
      searchText: searchText
    });
    
    if (searchText.trim()) {
      this.searchItems(searchText);
    } else {
      this.setData({
        filteredItems: [],
        searchResults: [],
        showSearchResult: false
      });
    }
  },

  // 执行搜索
  searchItems(searchText) {
    const lowerSearchText = searchText.toLowerCase();
    console.log('执行搜索:', searchText);
    
    // 创建搜索结果数组，格式化为需要的样式
    let searchResults = [];
    
    // 搜索quickActions中的项目
    const quickMatches = this.data.quickActions.filter(item => {
      return item.title.toLowerCase().includes(lowerSearchText) || 
             (item.subtitle && item.subtitle.toLowerCase().includes(lowerSearchText));
    });
    
    // 搜索menuItems中的项目
    const menuMatches = this.data.menuItems.filter(item => {
      return item.title.toLowerCase().includes(lowerSearchText) || 
             (item.subtitle && item.subtitle.toLowerCase().includes(lowerSearchText));
    });
    
    // 格式化搜索结果
    quickMatches.forEach(item => {
      searchResults.push({
        id: `quick-${item.title}`,
        title: item.title,
        description: item.subtitle || '',
        url: item.url,
        icon: item.icon || item.iconText || '📋',
        color: item.color || '#333'
      });
    });
    
    menuMatches.forEach(item => {
      searchResults.push({
        id: `menu-${item.title}`,
        title: item.title,
        description: item.subtitle || '',
        url: item.url,
        icon: item.iconText || '📋',
        color: '#333'
      });
    });
    
    console.log('搜索结果数量:', searchResults.length);
    
    this.setData({
      searchResults: searchResults,
      showSearchResult: true
    });
  },

  // 清除搜索
  clearSearch() {
    this.setData({
      searchText: '',
      filteredItems: [],
      searchResults: [],
      showSearchResult: false
    });
  },
  
  // 处理搜索结果点击，执行页面跳转
  onSearchItemClick(e) {
    const item = e.currentTarget.dataset.item;
    console.log('搜索项被点击:', item.title);
    
    if (!item.url) {
      wx.showToast({
        title: '该功能暂未实现',
        icon: 'none'
      });
      return;
    }
    
    // 执行页面跳转
    wx.navigateTo({
      url: item.url,
      success: () => {
        console.log('跳转成功到:', item.url);
      },
      fail: (err) => {
        console.error('跳转失败:', err);
        wx.showToast({
          title: '无法打开该页面',
          icon: 'none'
        });
      }
    });
  },
  
  // 处理搜索结果项点击（新格式）
  navigateToPage(e) {
    const url = e.currentTarget.dataset.url || e.currentTarget.dataset.item?.url;
    if (!url) {
      wx.showToast({
        title: '该功能暂未实现',
        icon: 'none'
      });
      return;
    }
    
    this.playVoice(item.title);
    
    // 根据是否是tabBar页面选择不同的跳转方式
    if (item.tabBar) {
      wx.switchTab({
        url: item.url,
        fail: (err) => {
          console.error('导航失败:', err);
          wx.showToast({
            title: '页面打开失败',
            icon: 'none'
          });
        }
      });
    } else {
      wx.navigateTo({
        url: item.url,
        fail: (err) => {
          console.error('导航失败:', err);
          wx.showToast({
            title: '页面打开失败',
            icon: 'none'
          });
        }
      });
    }
  },

  onShow() {
    this.updateSettings();
    this.checkHealthRecordTime();
    this.checkHealthAlerts();
    this.startAnnouncementScroll();
    this.syncActivitiesToStorage();
  },

  // 将活动数据同步到本地存储，供互动广场页面使用
  syncActivitiesToStorage() {
    try {
      wx.setStorageSync('homeActivities', this.data.activities);
      console.log('活动数据已同步到本地存储');
    } catch (e) {
      console.error('同步活动数据失败:', e);
    }
  },

  // 生命周期函数--监听页面加载完成
  onReady() {
    this.syncActivitiesToStorage();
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

  // 查看通知
  viewNotifications() {
    wx.navigateTo({
      url: '/pages/notices/notices'
    });
  },

  // 查看个人资料
  viewUserProfile() {
    wx.navigateTo({
      url: '/pages/settings/settings'
    });
  },

  // 导航到活动页面
  navigateToActivities() {
    wx.navigateTo({
      url: '/pages/social/social?tab=activities'
    });
  },

  // 查看活动详情
  viewActivityDetail(e) {
    const activityId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/social/social?tab=activities&activityId=${activityId}`
    });
  },

  // 查看所有服务人员
  viewAllStaff() {
    wx.navigateTo({
      url: '/pages/staff/staff'
    });
  },

  // 查看服务人员详情
  viewStaffDetail(e) {
    const staffId = e.currentTarget.dataset.id;
    const staff = this.data.staffList.find(item => item.id === staffId);
    if (staff) {
      wx.showModal({
        title: staff.name,
        content: `角色：${staff.role}\n电话：${staff.phone}`,
        showCancel: true,
        confirmText: '拨打',
        success: (res) => {
          if (res.confirm) {
            wx.makePhoneCall({
              phoneNumber: staff.phone
            });
          }
        }
      });
    }
  },

  // 获取活动标签样式类
  getTagClass(type) {
    switch (type) {
      case '健康讲座':
        return 'tag-health';
      case '文化活动':
        return 'tag-culture';
      default:
        return 'tag-default';
    }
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
    const item = e.currentTarget.dataset.item;
    console.log('准备跳转:', item);
    if (!item || !item.url) {
      wx.showToast({
        title: '页面路径错误',
        icon: 'none'
      });
      console.error('导航失败: 缺少item或url');
      return;
    }
    this.playVoice(item.title);
    
    // 根据是否是tabBar页面选择不同的跳转方式
    const jumpType = item.tabBar ? 'switchTab' : 'navigateTo';
    console.log(`执行${jumpType}跳转:`, item.url);
    
    if (item.tabBar) {
      wx.switchTab({
        url: item.url,
        success: () => {
          console.log('switchTab跳转成功:', item.url);
        },
        fail: (err) => {
          console.error('switchTab导航失败:', err);
          wx.showToast({
            title: '页面打开失败',
            icon: 'none'
          });
        }
      });
    } else {
      wx.navigateTo({
        url: item.url,
        success: () => {
          console.log('navigateTo跳转成功:', item.url);
        },
        fail: (err) => {
          console.error('navigateTo导航失败:', err);
          wx.showToast({
            title: '页面打开失败',
            icon: 'none'
          });
        }
      });
    }
  },

  // 快捷操作
  handleQuickAction(e) {
    const action = e.currentTarget.dataset.action;
    // 查找对应的快捷操作项
    const quickAction = this.data.quickActions.find(item => item.action === action);
    if (quickAction && quickAction.url) {
      // 复用navigateToPage的逻辑
      const item = quickAction;
      this.playVoice(item.title);
      
      // 根据是否是tabBar页面选择不同的跳转方式
      if (item.tabBar) {
        wx.switchTab({
          url: item.url,
          fail: (err) => {
            console.error('导航失败:', err);
            wx.showToast({
              title: '页面打开失败',
              icon: 'none'
            });
          }
        });
      } else {
        wx.navigateTo({
          url: item.url,
          fail: (err) => {
            console.error('导航失败:', err);
            wx.showToast({
              title: '页面打开失败',
              icon: 'none'
            });
          }
        });
      }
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
