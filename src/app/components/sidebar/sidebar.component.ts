import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardData } from '../../models/dashboard-data';
import { NavItem } from '../../models/models';
import { Rbac } from '../../models/rbac';

@Component({
  selector: 'app-sidebar',
  imports: [FormsModule, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block shrink-0' },
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class SidebarComponent {
  protected readonly data = inject(DashboardData);
  protected readonly rbac = inject(Rbac);

  /** Sections/items filtered by the active role; sections with no visible items are dropped. */
  protected readonly sections = computed(() =>
    this.data.nav
      .filter((s) => this.rbac.can(s.rbac))
      .map((s) => ({ ...s, items: s.items.filter((i) => this.rbac.can(i.rbac)) }))
      .filter((s) => s.items.length > 0),
  );

  protected badgeClass(item: NavItem): string {
    switch (item.badge) {
      case 'warning':
        return 'px-1.5 py-0.5 rounded-full bg-warning text-on-warning text-label-sm font-label';
      case 'secondary':
        return 'px-1.5 py-0.5 rounded-full bg-light-secondary text-light-on-secondary text-label-sm font-label';
      default:
        return 'font-label text-label-sm text-dark-primary';
    }
  }
}
