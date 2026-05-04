// 微信小程序设置组件
import { SettingsService } from '../../services/settings.service';

export type FontSize = 'default' | 'large' | 'extra-large';

export class SettingsComponent {
  private settingsService: SettingsService;

  constructor() {
    // 直接实例化服务
    this.settingsService = new SettingsService();
  }

  // 微信小程序页面初始化方法
  onLoad() {
    // 页面加载时的逻辑
  }

  get darkMode(): boolean {
    return this.settingsService.darkMode;
  }
  
  get fontSize(): FontSize {
    return this.settingsService.fontSize;
  }
  
  get textToSpeech(): boolean {
    return this.settingsService.textToSpeech;
  }

  toggleDarkMode() {
    this.settingsService.toggleDarkMode();
  }
  
  setFontSize(size: FontSize) {
    this.settingsService.setFontSize(size);
  }

  toggleTextToSpeech() {
    this.settingsService.toggleTextToSpeech();
  }
}
