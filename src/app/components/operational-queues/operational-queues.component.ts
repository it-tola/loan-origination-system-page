import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { DashboardData } from '../../shared/dashboard-data';
import { DashboardFilters } from '../../shared/dashboard-filters';
import { QueueTabId } from '../../models/models';
import { StatusBadge } from '../../shared/status-badge';

@Component({
  selector: 'app-operational-queues',
  imports: [CurrencyPipe, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './operational-queues.component.html',
  styleUrl: './operational-queues.component.css',
})
export class OperationalQueuesComponent {
  protected readonly data = inject(DashboardData);
  private readonly filters = inject(DashboardFilters);

  protected readonly active = signal<QueueTabId>('recent-apps');

  /** Recent applications, narrowed by the product/status filters and the header search. */
  protected readonly recentApps = computed(() => {
    const product = this.filters.product();
    const status = this.filters.status();
    const q = this.filters.search().trim().toLowerCase();
    return this.data.recentApps.filter(
      (a) =>
        (!product || a.product === product) &&
        (!status || a.status === status) &&
        (!q || `${a.no} ${a.cif} ${a.customer}`.toLowerCase().includes(q)),
    );
  });

  protected readonly counts = computed<Record<QueueTabId, number>>(() => ({
    'recent-apps': this.recentApps().length,
    'pending-kyc': this.data.kyc.length,
    'pending-uw': this.data.underwriting.length,
    'recent-disb': this.data.disbursements.length,
    'recent-audit': this.data.audit.length,
  }));
}
