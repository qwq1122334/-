import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsService } from '../../services/settings.service';

interface Notice {
  id: number;
  title: string;
  summary: string;
  content: string;
  date: string;
}

@Component({
  selector: 'app-notices',
  templateUrl: './notices.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class NoticesComponent {
  settingsService = inject(SettingsService);
  
  notices = signal<Notice[]>([
    { id: 1, title: '社区花园春季种植日', summary: '本周六和我们一起种植新的花卉和蔬菜。', content: '关于种植日的全部详情...', date: '2024年5月15日' },
    { id: 2, title: '每周象棋俱乐部会议', summary: '象棋俱乐部将于周三在社区中心举行会议。', content: '欢迎所有水平的爱好者参加...', date: '2024年5月12日' },
    { id: 3, title: '关于垃圾收集的重要更新', summary: '下个月开始将实行新的垃圾和回收物收集时间表。', content: '请注意新的收集日期...', date: '2024年5月10日' }
  ]);
  
  selectedNotice = signal<Notice | null>(null);

  isSpeaking = signal(false);

  selectNotice(notice: Notice) {
    this.selectedNotice.set(this.selectedNotice()?.id === notice.id ? null : notice);
  }

  speak(text: string) {
    if (!this.settingsService.textToSpeech()) return;

    if (this.isSpeaking()) {
      window.speechSynthesis.cancel();
      this.isSpeaking.set(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => this.isSpeaking.set(true);
    utterance.onend = () => this.isSpeaking.set(false);
    utterance.onerror = () => this.isSpeaking.set(false);
    window.speechSynthesis.speak(utterance);
  }
}