import { Injectable, signal, effect, inject } from '@angular/core';
import { StorageService } from './storage.service';

type FontSize = 'default' | 'large' | 'extra-large';

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private storageService = inject(StorageService);

  // Signals for settings
  darkMode = signal<boolean>(this.storageService.getItem('settings-darkMode', false));
  fontSize = signal<FontSize>(this.storageService.getItem('settings-fontSize', 'default'));
  textToSpeech = signal<boolean>(this.storageService.getItem('settings-tts', true));

  constructor() {
    // Persist settings changes to localStorage
    effect(() => this.storageService.setItem('settings-darkMode', this.darkMode()));
    effect(() => this.storageService.setItem('settings-fontSize', this.fontSize()));
    effect(() => this.storageService.setItem('settings-tts', this.textToSpeech()));
  }

  toggleDarkMode() {
    this.darkMode.update(value => !value);
  }

  setFontSize(size: FontSize) {
    this.fontSize.set(size);
  }
  
  toggleTextToSpeech() {
    this.textToSpeech.update(value => !value);
  }
}
