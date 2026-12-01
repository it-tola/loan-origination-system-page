import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Kpi } from '.././models/models';

@Component({
  selector: 'app-kpi-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block h-full' },
  template: `
    <article class="bg-light-surface border border-light-outline-variant rounded-lg p-4 shadow-sm flex flex-col justify-between gap-2 h-full">
      <div class="flex items-center justify-between gap-2">
        <span class="font-label text-label-md text-light-on-surface-variant">{{ kpi().label }}</span>
        <span class="material-symbols-outlined text-[18px]" [class]="kpi().iconClass" aria-hidden="true">{{ kpi().icon }}</span>
      </div>
      <div class="flex items-baseline justify-between gap-2">
        <span class="font-headline text-headline-lg text-light-on-surface tabular-nums">{{ kpi().value }}</span>
        <span class="font-label text-label-sm tabular-nums" [class]="kpi().deltaClass">{{ kpi().delta }}</span>
      </div>
    </article>
  `,
})
export class KpiCard {
  readonly kpi = input.required<Kpi>();
}
