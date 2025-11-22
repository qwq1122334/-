// pages/help/help.js
const app = getApp();

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    helpItems: [
      {
        id: 1,
        title: '如何记录健康数据',
        content: '1. 进入"健康记录"页面\n2. 点击"记录血压"或"记录血糖"按钮\n3. 输入相应的数值\n4. 点击"保存"完成记录\n5. 系统会自动检测数据是否异常并提醒'
      },
      {
        id: 2,
        title: '如何使用用药提醒',
        content: '1. 进入"用药提醒"页面\n2. 点击"添加用药"按钮\n3. 填写药品名称、用药时间、每日次数、每次用量等信息\n4. 保存后系统会在设定时间提醒您服药\n5. 服药后可以点击"标记已服用"'
      },
      {
        id: 3,
        title: '如何查看通知',
        content: '1. 在首页或底部导航栏点击"社区通知"\n2. 可以浏览所有通知列表\n3. 点击通知可以查看详情\n4. 可以收藏喜欢的通知\n5. 可以点击朗读按钮听取通知内容'
      },
      {
        id: 4,
        title: '如何设置紧急联系人',
        content: '1. 进入"个人设置"页面\n2. 点击"紧急联系人"选项\n3. 点击"添加联系人"按钮\n4. 填写联系人姓名、电话、关系\n5. 在首页可以快速拨打紧急联系人电话'
      },
      {
        id: 5,
        title: '如何调整字体大小',
        content: '1. 进入"个人设置"页面\n2. 在"字体大小"区域选择：标准、大号、特大\n3. 选择后立即生效，所有页面都会应用新的字体大小'
      },
      {
        id: 6,
        title: '如何使用深色模式',
        content: '1. 进入"个人设置"页面\n2. 打开"深色模式"开关\n3. 界面会切换为深色主题，保护眼睛\n4. 可以随时关闭深色模式'
      },
      {
        id: 7,
        title: '如何导出健康数据',
        content: '1. 进入"健康记录"页面\n2. 点击"导出数据"按钮\n3. 系统会生成PDF格式的健康报告\n4. 包含所有健康记录和统计数据\n5. 可以保存到手机或分享给家人'
      },
      {
        id: 8,
        title: '如何使用语音输入',
        content: '1. 在健康记录页面，点击"语音输入"按钮\n2. 按住按钮开始录音\n3. 松开按钮结束录音\n4. 系统会将语音转换为文字\n5. 确认后保存记录'
      }
    ],
    selectedId: null
  },

  onShow() {
    this.updateSettings();
  },

  updateSettings() {
    const { fontSize, darkMode } = app.globalData.settings || {};
    this.setData({
      fontSizeClass: `font-size-${fontSize || 'default'}`,
      darkModeClass: darkMode ? 'dark-mode' : ''
    });
  },

  // 展开/收起帮助项
  toggleHelp(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({
      selectedId: this.data.selectedId === id ? null : id
    });
    this.playVoice('查看帮助');
  },

  // 朗读帮助内容
  speakHelp(e) {
    const { title, content } = e.currentTarget.dataset;
    const text = `${title}。${content}`;
    
    const settings = app.globalData.settings || {};
    if (settings.textToSpeech) {
      wx.showToast({
        title: '正在朗读...',
        icon: 'none',
        duration: 2000
      });
      // 模拟朗读
      setTimeout(() => {
        wx.showToast({
          title: '朗读完成',
          icon: 'success',
          duration: 1000
        });
      }, 3000);
    } else {
      wx.showToast({
        title: '请在设置中开启语音朗读',
        icon: 'none'
      });
    }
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

