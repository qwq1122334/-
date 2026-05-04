// 微信小程序健康服务
// 为wx对象添加类型声明
declare global {
  interface Window {
    wx?: any;
  }
}

declare const wx: any;

import { StorageService } from './storage.service';

export type HealthRecord = {
  id: number;
  type: 'blood_pressure' | 'blood_sugar';
  timestamp: number;
  systolic?: number;
  diastolic?: number;
  sugarLevel?: number;
  sugarType?: 'fasting' | 'post_meal';
};

// 服务类
export class HealthService {
  private storageService: StorageService;
  
  private readonly healthRecordsKey = 'health_records';

  // 使用私有变量存储记录
  private _records: HealthRecord[];
  
  constructor() {
    this.storageService = new StorageService();
    this._records = this.storageService.getItem(this.healthRecordsKey, []);
  }
  
  // 获取所有记录
  get records(): HealthRecord[] {
    return this._records;
  }
  
  // 获取最近7条记录
  get last7Records(): HealthRecord[] {
    return this._records.slice(-7);
  }

  addRecord(recordData: Omit<HealthRecord, 'id' | 'timestamp'>) {
    const newRecord: HealthRecord = {
      ...recordData,
      id: Date.now(),
      timestamp: Date.now()
    };
    
    this._records = [...this._records, newRecord];
    this.storageService.setItem(this.healthRecordsKey, this._records);
  }

  deleteRecord(id: number) {
    this._records = this._records.filter(r => r.id !== id);
    this.storageService.setItem(this.healthRecordsKey, this._records);
  }
  
  getLastRecordTimestamp(): number | null {
    if (this._records.length === 0) {
      return null;
    }
    return this._records[this._records.length - 1].timestamp;
  }

  importData(dataString: string): { success: boolean, message: string } {
    try {
      // 在微信小程序中使用Base64编码/解码需要特殊处理
      // 使用更通用的方式处理Base64解码
      let decodedString: string;
      
      if (typeof wx !== 'undefined' && wx.base64Decode) {
        decodedString = wx.base64Decode(dataString);
      } else {
        // 降级处理，使用通用的Base64解码方式
        try {
          // 浏览器环境的Base64解码方式
          if (typeof atob !== 'undefined') {
            decodedString = decodeURIComponent(atob(dataString).split('').map(function(c) {
              return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
          } else {
            // 不支持Base64解码的环境
            throw new Error('不支持Base64解码');
          }
        } catch (error) {
          console.error('Base64解码失败:', error);
          return { success: false, message: '数据解码失败' };
        }
      }
      
      const parsedData = JSON.parse(decodedString);

      if (Array.isArray(parsedData) && parsedData.every(item => 'id' in item && 'type' in item && 'timestamp' in item)) {
        this._records = parsedData;
        this.storageService.setItem(this.healthRecordsKey, parsedData);
        return { success: true, message: '数据导入成功！' };
      } else {
        return { success: false, message: '无效的数据格式。' };
      }
    } catch (e) {
      console.error("Import failed", e);
      return { success: false, message: '数据导入失败，代码可能不正确。' };
    }
  }

  exportData(): string {
    const dataString = JSON.stringify(this._records);
    
    // 在微信小程序中使用Base64编码/解码需要特殊处理
    if (typeof wx !== 'undefined' && wx.base64Encode) {
      return wx.base64Encode(dataString);
    } else {
      // 降级处理，使用通用的Base64编码方式
      try {
        // 浏览器环境的Base64编码方式
        if (typeof btoa !== 'undefined') {
          return btoa(encodeURIComponent(dataString).replace(/%([0-9A-F]{2})/g, function(match, p1) {
            return String.fromCharCode(parseInt(p1, 16));
          }));
        } else {
          // 不支持Base64编码的环境，返回原始数据
          console.warn('不支持Base64编码，返回原始数据');
          return dataString;
        }
      } catch (error) {
        console.error('Base64编码失败:', error);
        return dataString;
      }
    }
  }
}