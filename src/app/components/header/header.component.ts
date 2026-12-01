import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DashboardData } from '../../shared/dashboard-data';
import { DashboardFilters } from '../../shared/dashboard-filters';
import { Rbac } from '../../models/rbac';

@Component({
  selector: 'app-header',
 imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sticky top-0 z-20 block' },
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
    protected readonly data = inject(DashboardData);
  protected readonly rbac = inject(Rbac);
  protected readonly filters = inject(DashboardFilters);
}
