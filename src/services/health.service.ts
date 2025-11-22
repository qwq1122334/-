import { Injectable, signal, computed, inject } from '@angular/core';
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

@Injectable({
  providedIn: 'root'
})
export class HealthService {
  private storageService = inject(StorageService);
  
  private readonly healthRecordsKey = 'health_records';

  records = signal<HealthRecord[]>(this.storageService.getItem(this.healthRecordsKey, []));

  last7Records = computed(() => this.records().slice(-7));

  addRecord(recordData: Omit<HealthRecord, 'id' | 'timestamp'>) {
    const newRecord: HealthRecord = {
      ...recordData,
      id: Date.now(),
      timestamp: Date.now()
    };
    this.records.update(records => {
      const updatedRecords = [...records, newRecord];
      this.storageService.setItem(this.healthRecordsKey, updatedRecords);
      return updatedRecords;
    });
  }

  deleteRecord(id: number) {
    this.records.update(records => {
      const updatedRecords = records.filter(r => r.id !== id);
      this.storageService.setItem(this.healthRecordsKey, updatedRecords);
      return updatedRecords;
    });
  }
  
  getLastRecordTimestamp(): number | null {
    const allRecords = this.records();
    if (allRecords.length === 0) {
      return null;
    }
    return allRecords[allRecords.length - 1].timestamp;
  }

  importData(dataString: string): { success: boolean, message: string } {
    try {
      const decodedString = atob(dataString);
      const parsedData = JSON.parse(decodedString);

      if (Array.isArray(parsedData) && parsedData.every(item => 'id' in item && 'type' in item && 'timestamp' in item)) {
        this.records.set(parsedData);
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
    const dataString = JSON.stringify(this.records());
    return btoa(dataString);
  }
}