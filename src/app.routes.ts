import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { NoticesComponent } from './components/notices/notices.component';
import { HobbiesComponent } from './components/hobbies/hobbies.component';
import { HealthComponent } from './components/health/health.component';
import { SettingsComponent } from './components/settings/settings.component';

export const APP_ROUTES: Routes = [
  { path: '', component: HomeComponent, title: '首页' },
  { path: 'notices', component: NoticesComponent, title: '社区通知' },
  { path: 'hobbies', component: HobbiesComponent, title: '兴趣小组' },
  { path: 'health', component: HealthComponent, title: '健康记录' },
  { path: 'settings', component: SettingsComponent, title: '设置' },
  { path: '**', redirectTo: '', pathMatch: 'full' }
];