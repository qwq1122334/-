// 微信小程序健康组件
import { HealthService } from '../../services/health.service';

// 为微信小程序API添加完整的类型声明
declare const wx: {
  showModal: (options: {
    title: string;
    content: string;
    success: (res: { confirm: boolean }) => void;
  }) => void;
  [key: string]: any; // 允许调用其他可能的wx方法
};

// 简化的表单验证函数 - 确保使用小写validators
const validators = {
  required: (value: any) => !!value || '此字段为必填项',
  min: (min: number) => (value: any) => Number(value) >= min || `值必须大于等于 ${min}`,
  max: (max: number) => (value: any) => Number(value) <= max || `值必须小于等于 ${max}`
};

// 简化的表单构建器
class SimpleFormBuilder {
  group(controlsConfig: any) {
    return {
      value: Object.keys(controlsConfig).reduce((acc: any, key: string) => {
        acc[key] = controlsConfig[key][0];
        return acc;
      }, {}),
      validators: Object.keys(controlsConfig).reduce((acc: any, key: string) => {
        acc[key] = controlsConfig[key][1];
        return acc;
      }, {}),
      valid: true,
      reset: function(newValues?: any) {
        Object.assign(this.value, newValues || {});
      },
      validate: function() {
        let isValid = true;
        for (const key in this.validators) {
          const valResults = this.validators[key];
          const value = this.value[key];
          
          if (Array.isArray(valResults)) {
            for (const validator of valResults) {
              const result = validator(value);
              if (result !== true) {
                isValid = false;
                break;
              }
            }
          } else if (valResults) {
            const result = valResults(value);
            if (result !== true) {
              isValid = false;
            }
          }
        }
        this.valid = isValid;
        return isValid;
      }
    };
  }
}

// 微信小程序健康组件类
export class HealthComponent {
  // 先声明并初始化SimpleFormBuilder实例
  fb: SimpleFormBuilder = new SimpleFormBuilder();
  
  // 再声明HealthService
  healthService: HealthService = new HealthService();

  // 使用简单变量替代Angular信号
  formType: 'bp' | 'bs' | null = null;
  dataTransferMode: 'idle' | 'export' | 'import' = 'idle';
  importStatus: { success: boolean; message: string } | null = null;
  exportedData: string = '';
  
  // 声明表单变量，但使用构造函数初始化以避免初始化顺序问题
  bpForm: any;
  bsForm: any;
  importForm: any;
  
  // 使用构造函数确保正确的初始化顺序
  constructor() {
    this.bpForm = this.fb.group({
      systolic: ['', [validators.required, validators.min(50), validators.max(300)]],
      diastolic: ['', [validators.required, validators.min(30), validators.max(200)]]
    });

    this.bsForm = this.fb.group({
      sugarLevel: ['', [validators.required, validators.min(1), validators.max(500)]],
      sugarType: ['fasting', validators.required]
    });

    this.importForm = this.fb.group({
      importData: ['', validators.required]
    });
  }

  get records() {
    return this.healthService.records;
  }
  
  get last7Records() {
    return this.healthService.last7Records;
  }
  
  // 计算属性替代computed
  get maxChartValue() {
    const values = this.last7Records.flatMap(r => [r.systolic ?? 0, r.diastolic ?? 0, r.sugarLevel ?? 0]);
    return Math.max(...values, 100); // 确保图表有最小高度
  }

  setFormType(type: 'bp' | 'bs' | null) {
    this.formType = type;
  }

  saveBloodPressure() {
    if (this.bpForm.validate()) {
      const { systolic, diastolic } = this.bpForm.value;
      this.healthService.addRecord({
        type: 'blood_pressure',
        systolic: Number(systolic),
        diastolic: Number(diastolic)
      });
      this.bpForm.reset();
      this.formType = null;
    }
  }

  saveBloodSugar() {
    if (this.bsForm.validate()) {
      const { sugarLevel, sugarType } = this.bsForm.value;
      this.healthService.addRecord({
        type: 'blood_sugar',
        sugarLevel: Number(sugarLevel),
        sugarType: sugarType as 'fasting' | 'post_meal'
      });
      this.bsForm.reset({ sugarType: 'fasting' });
      this.formType = null;
    }
  }

  deleteRecord(id: number) {
    // 微信小程序使用wx.showModal替代confirm
    wx.showModal({
      title: '确认删除',
      content: '您确定要删除此记录吗？',
      success: (res) => {
        if (res.confirm) {
          this.healthService.deleteRecord(id);
        }
      }
    });
  }

  getBarHeight(value: number | undefined): string {
    if (value === undefined) return '0%';
    const percentage = (value / this.maxChartValue) * 100;
    return `${Math.max(percentage, 1)}%`; // min height of 1%
  }

  setExportMode() {
    this.dataTransferMode = 'export';
    this.exportedData = this.healthService.exportData();
  }

  importData() {
    const data = this.importForm.value.importData;
    if (data) {
      const result = this.healthService.importData(data);
      this.importStatus = result;
      if (result.success) {
        // 直接重置状态，避免使用setTimeout可能导致的类型问题
        this.dataTransferMode = 'idle';
        this.importStatus = null;
        this.importForm.reset();
      }
    }
  }
}