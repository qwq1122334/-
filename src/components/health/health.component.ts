import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HealthService, HealthRecord } from '../../services/health.service';

@Component({
  selector: 'app-health',
  templateUrl: './health.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, ReactiveFormsModule, DatePipe]
})
export class HealthComponent {
  healthService = inject(HealthService);
  fb = inject(FormBuilder);

  formType = signal<'bp' | 'bs' | null>(null);
  dataTransferMode = signal<'idle' | 'export' | 'import'>('idle');
  importStatus = signal<{ success: boolean; message: string } | null>(null);
  
  exportedData = signal('');
  
  bpForm = this.fb.group({
    systolic: ['', [Validators.required, Validators.min(50), Validators.max(300)]],
    diastolic: ['', [Validators.required, Validators.min(30), Validators.max(200)]]
  });

  bsForm = this.fb.group({
    sugarLevel: ['', [Validators.required, Validators.min(1), Validators.max(500)]],
    sugarType: ['fasting', Validators.required]
  });

  importForm = this.fb.group({
    importData: ['', Validators.required]
  });

  get records() {
    return this.healthService.records;
  }
  
  get last7Records() {
    return this.healthService.last7Records;
  }
  
  maxChartValue = computed(() => {
    const values = this.last7Records().flatMap(r => [r.systolic ?? 0, r.diastolic ?? 0, r.sugarLevel ?? 0]);
    return Math.max(...values, 100); // Ensure a minimum height for the chart
  });

  setFormType(type: 'bp' | 'bs' | null) {
    this.formType.set(type);
  }

  saveBloodPressure() {
    if (this.bpForm.valid) {
      const { systolic, diastolic } = this.bpForm.value;
      this.healthService.addRecord({
        type: 'blood_pressure',
        systolic: Number(systolic),
        diastolic: Number(diastolic)
      });
      this.bpForm.reset();
      this.formType.set(null);
    }
  }

  saveBloodSugar() {
    if (this.bsForm.valid) {
      const { sugarLevel, sugarType } = this.bsForm.value;
      this.healthService.addRecord({
        type: 'blood_sugar',
        sugarLevel: Number(sugarLevel),
        sugarType: sugarType as 'fasting' | 'post_meal'
      });
      this.bsForm.reset({ sugarType: 'fasting' });
      this.formType.set(null);
    }
  }

  deleteRecord(id: number) {
    if (confirm('您确定要删除此记录吗？')) {
      this.healthService.deleteRecord(id);
    }
  }

  getBarHeight(value: number | undefined): string {
    if (value === undefined) return '0%';
    const percentage = (value / this.maxChartValue()) * 100;
    return `${Math.max(percentage, 1)}%`; // min height of 1%
  }

  setExportMode() {
    this.dataTransferMode.set('export');
    this.exportedData.set(this.healthService.exportData());
  }

  importData() {
    const data = this.importForm.value.importData;
    if (data) {
      const result = this.healthService.importData(data);
      this.importStatus.set(result);
      if (result.success) {
        setTimeout(() => {
          this.dataTransferMode.set('idle');
          this.importStatus.set(null);
          this.importForm.reset();
        }, 2000);
      }
    }
  }
}