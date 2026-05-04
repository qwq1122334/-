// 微信小程序存储服务
// 为微信小程序API添加类型声明
declare const wx: {
  setStorageSync: (key: string, value: any) => void;
  getStorageSync: (key: string) => any;
  [key: string]: any;
};

export class StorageService {
  setItem<T>(key: string, value: T): void {
    try {
      // 仅使用微信小程序的存储API
      wx.setStorageSync(key, value);
    } catch (e) {
      console.error('Error saving to storage', e);
    }
  }

  getItem<T>(key: string, defaultValue: T): T {
    try {
      // 仅使用微信小程序的存储API
      const item = wx.getStorageSync(key);
      return item !== '' ? item : defaultValue;
    } catch (e) {
      console.error('Error reading from storage', e);
      return defaultValue;
    }
  }
}
