import { Injectable, inject, signal } from '@angular/core';
import { DashboardData } from './dashboard-data';

/** Shared UI state: global search (header) + dashboard filters. */
@Injectable({ providedIn: 'root' })
export class DashboardFilters {
  private readonly data = inject(DashboardData);

  readonly search = signal('');
  readonly dateRange = signal(this.data.options.dateRanges[0]);
  readonly branch = signal(this.data.options.branches[0]);
  readonly product = signal('');
  readonly status = signal('');
}
