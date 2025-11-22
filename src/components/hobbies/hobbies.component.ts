import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Hobby {
  name: string;
  description: string;
  icon: string;
  contactInfo: string;
}

@Component({
  selector: 'app-hobbies',
  templateUrl: './hobbies.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class HobbiesComponent {
  hobbies = signal<Hobby[]>([
    { name: '舞蹈', description: '参加我们每周的舞蹈课。欢迎所有风格！', icon: '💃', contactInfo: '请联系社区中心前台加入小组。' },
    { name: '象棋社', description: '挑战您的大脑，结交新朋友。', icon: '♟️', contactInfo: '象棋社每周三下午2点活动，直接前来即可！' },
    { name: '钓鱼', description: '和我们的钓鱼小组一起在湖边放松。', icon: '🎣', contactInfo: '需要钓鱼证。请联系张先生了解小组详情。' },
    { name: '广场舞', description: '一种锻炼和社交的有趣方式。', icon: '🕺', contactInfo: '每周五晚上活动，欢迎初学者。' },
  ]);

  selectedHobby = signal<Hobby | null>(null);
  
  selectHobby(hobby: Hobby) {
    this.selectedHobby.set(this.selectedHobby()?.name === hobby.name ? null : hobby);
  }
}