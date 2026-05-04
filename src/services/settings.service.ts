// 微信小程序设置服务
// 为wx对象添加类型声明
declare global {
  interface Window {
    wx?: any;
  }
}

declare const wx: any;

import { StorageService } from './storage.service';

type FontSize = 'default' | 'large' | 'extra-large';

export class SettingsService {
  private storageService: StorageService;
  
  // 使用普通变量替代Angular的signal
  private _darkMode: boolean;
  private _fontSize: FontSize;
  private _textToSpeech: boolean;

  constructor() {
    this.storageService = new StorageService();
    // 从存储中加载设置
    this._darkMode = this.storageService.getItem('settings-darkMode', false);
    this._fontSize = this.storageService.getItem('settings-fontSize', 'default');
    this._textToSpeech = this.storageService.getItem('settings-tts', true);
  }
  
  // 使用getter替代signal()调用
  get darkMode(): boolean {
    return this._darkMode;
  }
  
  get fontSize(): FontSize {
    return this._fontSize;
  }
  
  get textToSpeech(): boolean {
    return this._textToSpeech;
  }

  toggleDarkMode() {
    this._darkMode = !this._darkMode;
    this.storageService.setItem('settings-darkMode', this._darkMode);
  }

  setFontSize(size: FontSize) {
    this._fontSize = size;
    this.storageService.setItem('settings-fontSize', this._fontSize);
  }
  
  toggleTextToSpeech() {
    this._textToSpeech = !this._textToSpeech;
    this.storageService.setItem('settings-tts', this._textToSpeech);
  }
}
