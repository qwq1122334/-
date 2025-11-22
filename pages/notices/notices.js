// pages/notices/notices.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    notices: [],
    selectedNoticeId: null,
    isSpeaking: false,
    textToSpeechEnabled: true,
    showAddForm: false,
    formData: {
      title: '',
      summary: '',
      date: '',
      image: ''
    }
  },

  onLoad(options) {
    this.loadNotices();
  },

  loadNotices() {
    let notices = wx.getStorageSync('notices') || [];
    // 如果没有本地通知，使用默认数据
    if (notices.length === 0) {
      notices = this.data.notices;
      wx.setStorageSync('notices', notices);
    }
    const favorites = wx.getStorageSync('notice_favorites') || {};
    notices = notices.map(n => ({
      ...n,
      favorited: !!favorites[n.id]
    }));
    this.setData({
      notices
    });
  },

  onShow() {
    const {
      fontSize,
      darkMode,
      textToSpeech
    } = app.globalData.settings;
    this.setData({
      fontSizeClass: `font-size-${fontSize}`,
      darkModeClass: darkMode ? 'dark-mode' : '',
      textToSpeechEnabled: textToSpeech
    });

    if (this.innerAudioContext) {
      this.innerAudioContext.destroy();
      this.innerAudioContext = null;
    }
  },

  onHide() {
    this.stopSpeak();
  },
  onUnload() {
    this.stopSpeak();
  },

  toggleDetail(e) {
    const noticeId = e.currentTarget.dataset.id;
    this.setData({
      selectedNoticeId: this.data.selectedNoticeId === noticeId ? null : noticeId
    });
  },

  toggleFavorite(e) {
    const noticeId = e.currentTarget.dataset.id;
    const favorites = wx.getStorageSync('notice_favorites') || {};
    const notices = this.data.notices.map(n => {
      if (n.id === noticeId) {
        n.favorited = !n.favorited;
        favorites[n.id] = n.favorited;
      }
      return n;
    });
    this.setData({
      notices
    });
    wx.setStorageSync('notice_favorites', favorites);
  },

  speak(e) {
    if (!this.data.textToSpeechEnabled) return;
    const {
      title,
      summary
    } = e.currentTarget.dataset;
    const text = `${title}。${summary}`;

    if (this.data.isSpeaking) {
      this.stopSpeak();
      return;
    }

    this.setData({
      isSpeaking: true
    });
    // 注意：微信小程序语音合成API需要申请插件或使用付费服务。
    // 这里使用一个简单的提示作为替代，说明功能意图。
    wx.showToast({
      title: '正在朗读内容...',
      icon: 'none',
      duration: 2000
    });
    // 模拟朗读结束
    setTimeout(() => {
      this.setData({
        isSpeaking: false
      });
    }, 5000);
  },

  stopSpeak() {
    // 停止朗读的逻辑
    this.setData({
      isSpeaking: false
    });
  },

  navigateToArticle(e) {
    const url = e.currentTarget.dataset.url;
    if (url) {
      wx.navigateTo({
        url: `/pages/webview/webview?url=${encodeURIComponent(url)}`,
      });
    }
  },

  // 显示添加表单
  showAddForm() {
    this.setData({
      showAddForm: true,
      formData: {
        title: '',
        summary: '',
        date: new Date().toLocaleDateString('zh-CN'),
        image: ''
      }
    });
    this.playVoice('添加通知');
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

  // 选择图片
  chooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          'formData.image': res.tempFilePaths[0]
        });
      }
    });
  },

  // 预览图片
  previewImage(e) {
    const url = e.currentTarget.dataset.url;
    if (url) {
      wx.previewImage({
        urls: [url],
        current: url
      });
    }
  },

  // 保存通知
  saveNotice() {
    const { title, summary, date, image } = this.data.formData;
    
    if (!title || !summary) {
      wx.showToast({
        title: '请填写标题和内容',
        icon: 'none'
      });
      return;
    }

    const notice = {
      id: Date.now(),
      title: title,
      summary: summary,
      date: date || new Date().toLocaleDateString('zh-CN'),
      image: image || '',
      url: '',
      createdAt: Date.now()
    };

    let notices = wx.getStorageSync('notices') || [];
    notices.unshift(notice); // 添加到开头
    wx.setStorageSync('notices', notices);

    this.playVoice('保存成功');
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });

    this.closeForm();
    this.loadNotices();
  },

  // 删除通知
  deleteNotice(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定要删除此通知吗？',
      success: (res) => {
        if (res.confirm) {
          let notices = wx.getStorageSync('notices') || [];
          notices = notices.filter(n => n.id !== id);
          wx.setStorageSync('notices', notices);
          this.loadNotices();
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
