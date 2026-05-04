// app.js
App({
  onLaunch() {
    // 初始化全局设置
    const settings = wx.getStorageSync('settings') || {
      fontSize: 'default', // 'default', 'large', 'extra-large'
      darkMode: false,
      textToSpeech: true,
      voicePrompt: true, // 语音提示开关
    };
    this.globalData.settings = settings;

    // 初始化服务人员数据
    const staffList = wx.getStorageSync('staff_list') || [];
    this.globalData.staffList = staffList;

    // 初始化默认活动数据
    this.initDefaultActivities();

    // 监听系统主题变化
    wx.onThemeChange((res) => {
      this.globalData.settings.darkMode = res.theme === 'dark';
      wx.setStorageSync('settings', this.globalData.settings);
    });

    // 延迟检查登录状态，避免页面未加载完成
    // 注意：如果用户正在登录流程中，不要立即检查
    setTimeout(() => {
      this.checkLoginStatus();
    }, 500);
  },

  // 初始化默认活动数据
  initDefaultActivities() {
    try {
      // 检查是否已有活动数据
      const existingActivities = wx.getStorageSync('socialActivities') || [];
      
      // 如果没有活动数据，添加默认活动
      if (existingActivities.length === 0) {
        const defaultActivities = [
          {
            id: Date.now() + 1,
            title: '重阳节文艺汇演',
            description: '社区举办的重阳节文艺汇演，邀请社区老年人参与表演，共度重阳节。',
            time: new Date('2024-10-23 09:00:00').getTime(),
            location: '社区活动中心',
            maxParticipants: 100,
            currentParticipants: 0,
            createdTime: Date.now(),
            category: '文化活动'
          },
          {
            id: Date.now() + 2,
            title: '冬季健康养生讲座',
            description: '邀请专业医生讲解冬季养生知识，帮助老年人度过健康冬季。',
            time: new Date('2024-10-25 14:00:00').getTime(),
            location: '社区会议室',
            maxParticipants: 50,
            currentParticipants: 0,
            createdTime: Date.now(),
            category: '健康讲座'
          },
          {
            id: Date.now() + 3,
            title: '社区太极拳教学',
            description: '每日清晨太极拳教学，适合老年人锻炼，增强体质。',
            time: new Date('2024-10-20 07:00:00').getTime(),
            location: '社区广场',
            maxParticipants: 30,
            currentParticipants: 0,
            createdTime: Date.now(),
            category: '体育活动',
            isDaily: true
          }
        ];
        
        wx.setStorageSync('socialActivities', defaultActivities);
        console.log('初始化默认活动数据成功');
      }
    } catch (error) {
      console.error('初始化默认活动数据失败', error);
    }
  },

  // 检查登录状态
  checkLoginStatus() {
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    const currentRoute = currentPage ? currentPage.route : '';
    
    // 如果当前在登录页，不需要检查
    if (currentRoute === 'pages/login/login') {
      return;
    }
    
    const isLoggedIn = wx.getStorageSync('isLoggedIn');
    const currentUser = wx.getStorageSync('currentUser');
    
    // 只有在确实未登录时才跳转
    if (!isLoggedIn || !currentUser) {
      // 未登录，跳转到登录页
      wx.reLaunch({
        url: '/pages/login/login'
      });
    }
  },

  globalData: {
    settings: null,
    user: null,
    staffList: []
  }
})
