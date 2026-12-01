import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ProductSegment } from '../models/models';

const CIRCUMFERENCE = Math.round(2 * Math.PI * 46); // 289

@Component({
  selector: 'app-product-mix',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <article class="h-full bg-light-surface border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col justify-between gap-4">
      <header>
        <h2 class="font-title text-title-md text-light-on-surface">Loan Product Mix</h2>
        <p class="font-body text-body-sm text-light-on-surface-variant">By originated volume</p>
      </header>

      <div class="flex items-center justify-center">
        <svg viewBox="0 0 120 120" class="w-28 h-28" role="img" aria-label="Loan Product Distribution donut chart">
          <circle cx="60" cy="60" r="46" fill="none" class="stroke-light-outline-variant" stroke-width="16" />
          @for (s of arcs(); track s.label) {
            <circle cx="60" cy="60" r="46" fill="none" stroke-width="16" transform="rotate(-90 60 60)"
                    [class]="s.strokeClass"
                    [attr.stroke-dasharray]="s.dash + ' ' + circumference"
                    [attr.stroke-dashoffset]="s.offset" />
          }
          <text x="60" y="64" text-anchor="middle" font-size="14" font-weight="700" class="fill-light-on-surface">{{ total() | number }}</text>
        </svg>
      </div>

      <div class="flex flex-col gap-1.5 text-body-sm">
        @for (s of segments(); track s.label) {
          <div class="flex items-center justify-between">
            <span class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full" [class]="s.dotClass"></span><span>{{ s.label }}</span>
            </span>
            <span class="font-label tabular-nums">{{ s.pct }}% (\${{ s.amount }}M)</span>
          </div>
        }
      </div>
    </article>
  `,
})
export class ProductMix {
  readonly total = input.required<number>();
  readonly segments = input.required<ProductSegment[]>();

  protected readonly circumference = CIRCUMFERENCE;

  protected readonly arcs = computed(() => {
    let used = 0;
    return this.segments().map((s) => {
      const dash = Math.round((CIRCUMFERENCE * s.pct) / 100);
      const arc = { ...s, dash, offset: -used };
      used += dash;
      return arc;
    });
  });
}
