import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';
import { signal } from '@angular/core';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterModule]
})
export class HeaderComponent {
  // Fix: Renamed 'location' to 'locationService' to avoid a potential naming conflict with the global 'window.location' object, which can cause type inference issues.
  // Fix: Explicitly type `locationService` as `Location` to resolve type inference issue.
  private locationService: Location = inject(Location);
  router = inject(Router);
  
  showBackButton = signal(false);
  pageTitle = signal('社区智慧养老');

  constructor() {
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.showBackButton.set(event.urlAfterRedirects !== '/');
      const currentRoute = this.router.config.find(route => `/${route.path}` === event.urlAfterRedirects);
      this.pageTitle.set(currentRoute?.title?.toString() || '社区智慧养老');
    });
  }

  goBack(): void {
    this.locationService.back();
  }
}
