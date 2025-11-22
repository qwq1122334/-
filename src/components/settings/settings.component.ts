import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsService } from '../../services/settings.service';

type FontSize = 'default' | 'large' | 'extra-large';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class SettingsComponent {
  settingsService = inject(SettingsService);

  get darkMode() {
    return this.settingsService.darkMode;
  }
  
  get fontSize() {
    return this.settingsService.fontSize;
  }
  
  get textToSpeech() {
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
