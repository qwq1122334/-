// 微信小程序应用根组件
// 为wx对象添加类型声明
declare global {
  interface Window {
    wx?: any;
  }
}

declare const wx: any;

import { SettingsService } from './services/settings.service';
import { HealthService } from './services/health.service';

// 移除Angular依赖，转换为微信小程序兼容格式
export class AppComponent {
  private settingsService: SettingsService;
  private healthService: HealthService;
  
  private showHealthReminder: boolean = false;

  constructor() {
    this.settingsService = new SettingsService();
    this.healthService = new HealthService();
    
    // 初始化设置
    this.initSettings();
  }

  // 初始化设置
  private initSettings() {
    const darkMode = this.settingsService.darkMode;
    const fontSize = this.settingsService.fontSize;
    
    // 微信小程序中使用wx.setNavigationBarColor等方法设置主题
    if (darkMode) {
      wx.setNavigationBarColor({
        frontColor: '#ffffff',
        backgroundColor: '#1a1a1a'
      });
    }
    
    // 字体大小在页面样式中处理
  }

  // 生命周期方法，对应微信小程序的onLoad
  onLoad() {
    this.checkHealthRecordTime();
  }
  
  checkHealthRecordTime() {
    const lastRecordTime = this.healthService.getLastRecordTimestamp();
    if (lastRecordTime) {
      const oneDay = 24 * 60 * 60 * 1000;
      const now = Date.now();
      if (now - lastRecordTime > oneDay) {
        this.showHealthReminder = true;
        this.showReminderModal();
      }
    } else {
      // 如果没有记录，显示提醒
      this.showHealthReminder = true;
      this.showReminderModal();
    }
  }

  // 显示提醒模态框
  private showReminderModal() {
    wx.showModal({
      title: '健康记录提醒',
      content: '您已经超过一天没有记录健康数据了，建议及时记录。',
      success: (res) => {
        if (res.confirm) {
          // 跳转到健康页面
          wx.navigateTo({
            url: '/pages/health/health'
          });
        }
      }
    });
  }

  closeModal() {
    this.showHealthReminder = false;
  }
}
