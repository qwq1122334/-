import { Component, ChangeDetectionStrategy, effect, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/shared/header/header.component';
import { ModalComponent } from './components/shared/modal/modal.component';
import { SettingsService } from './services/settings.service';
import { HealthService } from './services/health.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterOutlet, HeaderComponent, ModalComponent],
})
export class AppComponent implements OnInit {
  settingsService = inject(SettingsService);
  healthService = inject(HealthService);
  
  showHealthReminder = signal(false);

  constructor() {
    effect(() => {
      const darkMode = this.settingsService.darkMode();
      const fontSize = this.settingsService.fontSize();
      
      document.documentElement.classList.toggle('dark', darkMode);
      
      document.body.classList.remove('font-size-default', 'font-size-large', 'font-size-extra-large');
      document.body.classList.add(`font-size-${fontSize}`);
    });
  }

  ngOnInit() {
    this.checkHealthRecordTime();
  }
  
  checkHealthRecordTime() {
    const lastRecordTime = this.healthService.getLastRecordTimestamp();
    if (lastRecordTime) {
      const oneDay = 24 * 60 * 60 * 1000;
      const now = Date.now();
      if (now - lastRecordTime > oneDay) {
        this.showHealthReminder.set(true);
      }
    } else {
        // If there are no records, perhaps remind them after first day of use.
        // For this demo, we can prompt if no records exist at all on startup.
        this.showHealthReminder.set(true);
    }
  }

  closeModal() {
    this.showHealthReminder.set(false);
  }
}
