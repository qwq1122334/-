// pages/staff/staff.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    staffList: []
  },

  onLoad() {
    this.updateSettings();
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

  // 加载服务人员列表
  loadStaffList() {
    try {
      // 从本地存储获取服务人员数据
      let staffList = wx.getStorageSync('staff_list') || [];
      
      // 如果没有数据，使用默认数据
      if (staffList.length === 0) {
        staffList = [
          {
            id: 1,
            name: '李护士',
            avatar: '👩‍⚕️',
            role: '护理人员',
            phone: '15594152137',
            description: '李护士为社区老年人提供专业的护理服务，包括测量血压、血糖等基础健康监测。'
          },
          {
            id: 2,
            name: '王医生',
            avatar: '👨‍⚕️',
            role: '社区医生',
            phone: '15594152138',
            description: '王医生为社区老年人提供健康咨询和基础医疗服务，定期开展健康讲座。'
          },
          {
            id: 3,
            name: '张志愿者',
            avatar: '👨‍💼',
            role: '志愿者',
            phone: '15594152139',
            description: '张志愿者为老年人提供免费的心理咨询服务，组织社区活动，陪伴孤寡老人。'
          }
        ];
        // 保存到本地存储
        wx.setStorageSync('staff_list', staffList);
      }
      
      this.setData({
        staffList: staffList
      });
    } catch (error) {
      console.error('加载服务人员列表失败', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  }
});