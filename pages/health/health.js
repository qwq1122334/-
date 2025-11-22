// pages/health/health.js
const app = getApp();
const util = require('../../utils/util.js');

Page({
  data: {
    fontSizeClass: 'font-size-default',
    darkModeClass: '',
    records: [],
    formType: null, // 'bp', 'bs', 'heart_rate', 'temperature', 'weight', 'steps'
    bpForm: {
      systolic: '',
      diastolic: ''
    },
    bsForm: {
      sugarLevel: '',
      sugarType: 'fasting'
    },
    heartRateForm: {
      rate: ''
    },
    temperatureForm: {
      temperature: ''
    },
    weightForm: {
      weight: '',
      targetWeight: ''
    },
    stepsForm: {
      steps: '',
      targetSteps: ''
    },
    chartData: [],
    showImportModal: false,
    importedData: null,
    statistics: {},
    isRecording: false,
    recordingTime: 0
  },

  onLoad(options) {
    if (options.data) {
      try {
        const decodedData = JSON.parse(decodeURIComponent(options.data));
        if (Array.isArray(decodedData)) {
          this.setData({
            showImportModal: true,
            importedData: decodedData
          });
        }
      } catch (e) {
        console.error('Failed to parse imported data', e);
        wx.showToast({
          title: '导入数据解析失败',
          icon: 'none'
        });
      }
    }
    if (options.type) {
      this.setData({
        formType: options.type
      });
    }
  },

  onShow() {
    this.updateSettings();
    this.loadRecords();
    this.calculateStatistics();
  },
  
  // 启用分享功能
  onShareAppMessage() {
    const dataToShare = wx.getStorageSync('health_records') || [];
    const encodedData = encodeURIComponent(JSON.stringify(dataToShare));
    return {
      title: '这是我的健康记录，请查收',
      path: `/pages/health/health?data=${encodedData}`,
      // imageUrl: '/assets/share_image.png' // 可选，自定义分享图片
    }
  },
  
  updateSettings() {
    const {
      fontSize,
      darkMode
    } = app.globalData.settings;
    this.setData({
      fontSizeClass: `font-size-${fontSize}`,
      darkModeClass: darkMode ? 'dark-mode' : ''
    });
  },

  loadRecords() {
    const records = wx.getStorageSync('health_records') || [];
    records.forEach(r => r.formattedTime = util.formatTime(new Date(r.timestamp)));
    this.setData({
      records: records.slice().reverse()
    });
    this.updateChart();
  },

  showForm(e) {
    this.setData({
      formType: e.currentTarget.dataset.type
    });
  },

  cancelForm() {
    this.setData({
      formType: null,
      bpForm: {
        systolic: '',
        diastolic: ''
      },
      bsForm: {
        sugarLevel: '',
        sugarType: 'fasting'
      },
      heartRateForm: {
        rate: ''
      },
      temperatureForm: {
        temperature: ''
      },
      weightForm: {
        weight: '',
        targetWeight: ''
      },
      stepsForm: {
        steps: '',
        targetSteps: ''
      }
    });
  },

  handleInput(e) {
    const {
      field
    } = e.currentTarget.dataset;
    const {
      form
    } = e.currentTarget.dataset;
    if (form && field) {
      this.setData({
        [`${form}.${field}`]: e.detail.value
      });
    }
  },

  handleSugarTypeChange(e) {
    const types = ['fasting', 'postprandial', 'random'];
    const selectedType = types[e.detail.value];
    this.setData({
      'bsForm.sugarType': selectedType
    });
  },

  saveBloodPressure() {
    const {
      systolic,
      diastolic
    } = this.data.bpForm;
    if (!systolic || !diastolic || isNaN(systolic) || isNaN(diastolic)) {
      wx.showToast({
        title: '请输入有效的血压值',
        icon: 'none'
      });
      return;
    }
    const record = {
      id: Date.now(),
      type: 'blood_pressure',
      systolic: Number(systolic),
      diastolic: Number(diastolic),
      timestamp: Date.now()
    };
    this.addRecord(record);
  },

  saveBloodSugar() {
    const {
      sugarLevel,
      sugarType
    } = this.data.bsForm;
    if (!sugarLevel || isNaN(sugarLevel)) {
      wx.showToast({
        title: '请输入有效的血糖值',
        icon: 'none'
      });
      return;
    }
    const record = {
      id: Date.now(),
      type: 'blood_sugar',
      sugarLevel: Number(sugarLevel),
      sugarType: sugarType,
      timestamp: Date.now()
    };
    this.addRecord(record);
  },

  addRecord(record) {
    // 检查异常
    const alert = this.checkHealthAlert(record);
    if (alert) {
      wx.showModal({
        title: '健康异常提醒',
        content: alert,
        showCancel: false,
        confirmText: '知道了'
      });
    }

    const records = wx.getStorageSync('health_records') || [];
    records.push(record);
    wx.setStorageSync('health_records', records);
    wx.setStorageSync('last_record_time', record.timestamp);
    
    this.playVoice('保存成功');
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });
    this.cancelForm();
    this.loadRecords();
    this.calculateStatistics();
  },

  // 检查健康异常
  checkHealthAlert(record) {
    if (record.type === 'blood_pressure') {
      if (record.systolic < 90 || record.systolic > 140) {
        return `收缩压 ${record.systolic} mmHg 超出正常范围（90-140 mmHg）`;
      }
      if (record.diastolic < 60 || record.diastolic > 90) {
        return `舒张压 ${record.diastolic} mmHg 超出正常范围（60-90 mmHg）`;
      }
    } else if (record.type === 'blood_sugar') {
      if (record.sugarType === 'fasting' && (record.sugarLevel < 3.9 || record.sugarLevel > 6.1)) {
        return `空腹血糖 ${record.sugarLevel} mmol/L 超出正常范围（3.9-6.1 mmol/L）`;
      }
      if (record.sugarType === 'postprandial' && record.sugarLevel >= 7.8) {
        return `餐后血糖 ${record.sugarLevel} mmol/L 超出正常范围（<7.8 mmol/L）`;
      }
    } else if (record.type === 'heart_rate') {
      if (record.rate < 60 || record.rate > 100) {
        return `心率 ${record.rate} 次/分 超出正常范围（60-100 次/分）`;
      }
    } else if (record.type === 'temperature') {
      if (record.temperature < 36.1 || record.temperature > 37.2) {
        return `体温 ${record.temperature}℃ 超出正常范围（36.1-37.2℃）`;
      }
    }
    return null;
  },

  // 保存心率
  saveHeartRate() {
    const { rate } = this.data.heartRateForm;
    if (!rate || isNaN(rate)) {
      wx.showToast({
        title: '请输入有效的心率值',
        icon: 'none'
      });
      return;
    }
    const record = {
      id: Date.now(),
      type: 'heart_rate',
      rate: Number(rate),
      timestamp: Date.now()
    };
    this.addRecord(record);
  },

  // 保存体温
  saveTemperature() {
    const { temperature } = this.data.temperatureForm;
    if (!temperature || isNaN(temperature)) {
      wx.showToast({
        title: '请输入有效的体温值',
        icon: 'none'
      });
      return;
    }
    const record = {
      id: Date.now(),
      type: 'temperature',
      temperature: Number(temperature),
      timestamp: Date.now()
    };
    this.addRecord(record);
  },

  // 保存体重
  saveWeight() {
    const { weight, targetWeight } = this.data.weightForm;
    if (!weight || isNaN(weight)) {
      wx.showToast({
        title: '请输入有效的体重值',
        icon: 'none'
      });
      return;
    }
    const record = {
      id: Date.now(),
      type: 'weight',
      weight: Number(weight),
      targetWeight: targetWeight ? Number(targetWeight) : null,
      timestamp: Date.now()
    };
    if (targetWeight && Math.abs(Number(weight) - Number(targetWeight)) > 5) {
      wx.showModal({
        title: '体重提醒',
        content: `当前体重 ${weight}kg，与目标体重 ${targetWeight}kg 相差较大`,
        showCancel: false
      });
    }
    this.addRecord(record);
  },

  // 保存步数
  saveSteps() {
    const { steps, targetSteps } = this.data.stepsForm;
    if (!steps || isNaN(steps)) {
      wx.showToast({
        title: '请输入有效的步数值',
        icon: 'none'
      });
      return;
    }
    const record = {
      id: Date.now(),
      type: 'steps',
      steps: Number(steps),
      targetSteps: targetSteps ? Number(targetSteps) : null,
      timestamp: Date.now()
    };
    if (targetSteps && Number(steps) < Number(targetSteps)) {
      wx.showModal({
        title: '步数提醒',
        content: `今日步数 ${steps} 步，未达到目标 ${targetSteps} 步`,
        showCancel: false
      });
    }
    this.addRecord(record);
  },

  // 计算统计数据
  calculateStatistics() {
    const records = wx.getStorageSync('health_records') || [];
    const now = Date.now();
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

    const last7Days = records.filter(r => r.timestamp >= sevenDaysAgo);
    const last30Days = records.filter(r => r.timestamp >= thirtyDaysAgo);

    const statistics = {
      bp: this.calculateBPStats(last7Days, last30Days),
      bs: this.calculateBSStats(last7Days, last30Days),
      heartRate: this.calculateHeartRateStats(last7Days, last30Days),
      temperature: this.calculateTemperatureStats(last7Days, last30Days)
    };

    this.setData({ statistics });
  },

  calculateBPStats(records7, records30) {
    const bpRecords = records7.filter(r => r.type === 'blood_pressure');
    if (bpRecords.length === 0) return null;
    
    const systolicValues = bpRecords.map(r => r.systolic);
    const diastolicValues = bpRecords.map(r => r.diastolic);
    
    return {
      avg7: {
        systolic: (systolicValues.reduce((a, b) => a + b, 0) / systolicValues.length).toFixed(1),
        diastolic: (diastolicValues.reduce((a, b) => a + b, 0) / diastolicValues.length).toFixed(1)
      },
      max: {
        systolic: Math.max(...systolicValues),
        diastolic: Math.max(...diastolicValues)
      },
      min: {
        systolic: Math.min(...systolicValues),
        diastolic: Math.min(...diastolicValues)
      },
      trend: this.calculateTrend(systolicValues)
    };
  },

  calculateBSStats(records7, records30) {
    const bsRecords = records7.filter(r => r.type === 'blood_sugar');
    if (bsRecords.length === 0) return null;
    
    const values = bsRecords.map(r => r.sugarLevel);
    
    return {
      avg7: (values.reduce((a, b) => a + b, 0) / values.length).toFixed(2),
      max: Math.max(...values),
      min: Math.min(...values),
      trend: this.calculateTrend(values)
    };
  },

  calculateHeartRateStats(records7, records30) {
    const hrRecords = records7.filter(r => r.type === 'heart_rate');
    if (hrRecords.length === 0) return null;
    
    const values = hrRecords.map(r => r.rate);
    
    return {
      avg7: (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1),
      max: Math.max(...values),
      min: Math.min(...values),
      trend: this.calculateTrend(values)
    };
  },

  calculateTemperatureStats(records7, records30) {
    const tempRecords = records7.filter(r => r.type === 'temperature');
    if (tempRecords.length === 0) return null;
    
    const values = tempRecords.map(r => r.temperature);
    
    return {
      avg7: (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1),
      max: Math.max(...values),
      min: Math.min(...values),
      trend: this.calculateTrend(values)
    };
  },

  calculateTrend(values) {
    if (values.length < 2) return '稳定';
    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));
    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
    const diff = secondAvg - firstAvg;
    if (Math.abs(diff) < 0.1) return '稳定';
    return diff > 0 ? '上升' : '下降';
  },

  // 语音输入
  startRecord() {
    this.setData({ isRecording: true, recordingTime: 0 });
    this.recordingTimer = setInterval(() => {
      this.setData({
        recordingTime: this.data.recordingTime + 1
      });
    }, 1000);

    wx.startRecord({
      success: (res) => {
        this.tempFilePath = res.tempFilePath;
        wx.showToast({
          title: '录音完成，请手动输入',
          icon: 'none',
          duration: 2000
        });
      },
      fail: () => {
        wx.showToast({
          title: '录音失败',
          icon: 'none'
        });
      },
      complete: () => {
        this.setData({ isRecording: false });
        if (this.recordingTimer) {
          clearInterval(this.recordingTimer);
          this.recordingTimer = null;
        }
      }
    });
  },

  stopRecord() {
    wx.stopRecord();
    this.setData({ isRecording: false });
    if (this.recordingTimer) {
      clearInterval(this.recordingTimer);
      this.recordingTimer = null;
    }
  },

  // 导出PDF（简化版，实际需要使用第三方库）
  exportPDF() {
    wx.showToast({
      title: 'PDF导出功能开发中',
      icon: 'none'
    });
    // 实际实现需要使用第三方PDF生成库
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
  },

  deleteRecord(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '您确定要删除此记录吗？',
      success: (res) => {
        if (res.confirm) {
          let records = wx.getStorageSync('health_records') || [];
          records = records.filter(r => r.id !== id);
          wx.setStorageSync('health_records', records);
          this.loadRecords();
        }
      }
    })
  },

  updateChart() {
    const last7Records = (wx.getStorageSync('health_records') || []).slice(-7);
    const allValues = last7Records.flatMap(r => [r.systolic || 0, r.diastolic || 0, r.sugarLevel || 0]);
    const maxValue = Math.max(...allValues, 100);

    const chartData = last7Records.map(r => {
      const date = new Date(r.timestamp);
      return {
        ...r,
        label: `${date.getMonth() + 1}/${date.getDate()}`,
        systolicHeight: `${(r.systolic || 0) / maxValue * 100}%`,
        diastolicHeight: `${(r.diastolic || 0) / maxValue * 100}%`,
        sugarHeight: `${(r.sugarLevel || 0) / maxValue * 100}%`,
      }
    });
    this.setData({
      chartData
    });
  },
  
  handleConfirmImport() {
    wx.setStorageSync('health_records', this.data.importedData);
    this.setData({ showImportModal: false, importedData: null });
    this.loadRecords();
    wx.showToast({ title: '数据导入成功！', icon: 'success' });
  },

  handleCancelImport() {
    this.setData({ showImportModal: false, importedData: null });
  },
  
  shareData() {
    wx.showToast({
      title: '请点击右上角菜单进行分享',
      icon: 'none',
      duration: 2500
    });
  },

  stopPropagation() {
    // 阻止事件冒泡
  }
});
