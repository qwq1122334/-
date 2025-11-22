// pages/emergency/emergency.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    contacts: [],
    showAddForm: false,
    formData: {
      name: '',
      phone: '',
      relation: ''
    }
  },

  onShow() {
    this.updateSettings();
    this.loadContacts();
  },

  updateSettings() {
    const { fontSize, darkMode } = app.globalData.settings || {};
    this.setData({
      fontSizeClass: `font-size-${fontSize || 'default'}`,
      darkModeClass: darkMode ? 'dark-mode' : ''
    });
  },

  // 加载联系人
  loadContacts() {
    const contacts = wx.getStorageSync('emergency_contacts') || [];
    this.setData({ contacts });
  },

  // 显示添加表单
  showAddForm() {
    this.setData({
      showAddForm: true,
      formData: {
        name: '',
        phone: '',
        relation: ''
      }
    });
    this.playVoice('添加联系人');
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

  // 保存联系人
  saveContact() {
    const { name, phone, relation } = this.data.formData;
    
    if (!name || !phone) {
      wx.showToast({
        title: '请填写姓名和电话',
        icon: 'none'
      });
      return;
    }

    // 简单的电话格式验证
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      wx.showToast({
        title: '请输入正确的手机号码',
        icon: 'none'
      });
      return;
    }

    const contact = {
      id: Date.now(),
      name: name,
      phone: phone,
      relation: relation || '家人',
      createdAt: Date.now()
    };

    const contacts = wx.getStorageSync('emergency_contacts') || [];
    contacts.push(contact);
    wx.setStorageSync('emergency_contacts', contacts);

    this.playVoice('保存成功');
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });

    this.closeForm();
    this.loadContacts();
  },

  // 拨打电话
  makeCall(e) {
    const phone = e.currentTarget.dataset.phone;
    wx.makePhoneCall({
      phoneNumber: phone,
      success: () => {
        this.playVoice('正在拨打电话');
      },
      fail: () => {
        wx.showToast({
          title: '拨打电话失败',
          icon: 'none'
        });
      }
    });
  },

  // 删除联系人
  deleteContact(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定要删除此联系人吗？',
      success: (res) => {
        if (res.confirm) {
          let contacts = wx.getStorageSync('emergency_contacts') || [];
          contacts = contacts.filter(c => c.id !== id);
          wx.setStorageSync('emergency_contacts', contacts);
          this.loadContacts();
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

