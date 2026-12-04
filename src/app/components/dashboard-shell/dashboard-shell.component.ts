import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DashboardComponent } from '../dashboard/dashboard.component';
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-dashboard-shell',
  imports: [SidebarComponent, DashboardComponent, HeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex h-dvh overflow-hidden bg-light-background">
      <app-sidebar />
      <div class="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <app-header />
        <app-dashboard />
      </div>
    </div>
  `,
})
export class DashboardShellComponent {}
