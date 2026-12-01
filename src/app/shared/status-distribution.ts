import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { StatusSlice } from '../models/models';

@Component({
  selector: 'app-status-distribution',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <article class="h-full bg-light-surface border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-4">
      <header>
        <h2 class="font-title text-title-md text-light-on-surface">Status Distribution</h2>
        <p class="font-body text-body-sm text-light-on-surface-variant">Active pipeline breakdown</p>
      </header>
      <div class="flex flex-col gap-3">
        @for (s of slices(); track s.label) {
          <div>
            <div class="flex justify-between text-label-sm font-label mb-1">
              <span>{{ s.label }}</span><span class="tabular-nums">{{ s.pct }}%</span>
            </div>
            <div class="h-2 rounded-full bg-light-surface-container overflow-hidden">
              <div class="h-full rounded-full" [class]="s.barClass" [style.width.%]="s.pct"></div>
            </div>
          </div>
        }
      </div>
    </article>
  `,
})
export class StatusDistribution {
  readonly slices = input.required<StatusSlice[]>();
}
