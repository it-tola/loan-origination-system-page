import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DashboardData } from '../../shared/dashboard-data';
import { DashboardFilters } from '../../shared/dashboard-filters';
import { Rbac } from '../../models/rbac';
import { KpiCard } from '../../shared/kpi-card';
import { DecisionChart } from '../../shared/decision-chart';
import { DisbursementChart } from '../../shared/disbursement-chart';
import { ProductMix } from '../../shared/product-mix';
import { StatusDistribution } from '../../shared/status-distribution';
import { TrendChart } from '../../shared/trend-chart';
import { OperationalQueuesComponent } from '../operational-queues/operational-queues.component';

@Component({
  selector: 'app-dashboard',
  imports: [
    FormsModule, KpiCard, TrendChart, StatusDistribution, ProductMix,
    DisbursementChart, DecisionChart, OperationalQueuesComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain' },
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  protected readonly data = inject(DashboardData);
  protected readonly filters = inject(DashboardFilters);
  protected readonly rbac = inject(Rbac);

  protected readonly canCreate = () => this.rbac.can(['SALE', 'USER', 'ADMIN', 'SUPER_ADMIN']); 
}
