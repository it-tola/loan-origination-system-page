import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const PX_PER_MILLION = 102 / 19.4; // tallest bar = 102px
const BASELINE = 120;

@Component({
  selector: 'app-disbursement-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <article class="bg-light-surface border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-4">
      <header class="flex items-center justify-between">
        <div>
          <h2 class="font-title text-title-md text-light-on-surface">Monthly Disbursement Amount</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant">Posted funds across channels (USD Millions)</p>
        </div>
        <span class="font-label text-label-sm text-success tabular-nums">{{ latest().label }}: \${{ latest().v }}M</span>
      </header>

      <svg viewBox="0 0 480 150" class="w-full h-36" role="img" aria-label="Monthly Disbursement Amount bar chart">
        <line x1="36" y1="120" x2="464" y2="120" class="stroke-light-surface-container-highest" />
        @for (b of bars(); track b.label; let last = $last) {
          <rect width="38" rx="4" [attr.x]="b.x" [attr.y]="b.y" [attr.height]="b.h" [class]="last ? 'fill-light-secondary' : 'fill-light-primary'" />
          <text [attr.x]="b.x + 8" y="138" font-size="11"
                [class]="last ? 'fill-light-on-surface' : 'fill-light-on-surface-variant'" [attr.font-weight]="last ? 600 : null">{{ b.label }}</text>
        }
      </svg>
    </article>
  `,
})
export class DisbursementChart {
  readonly months = input.required<string[]>();
  readonly values = input.required<number[]>(); // USD millions

  protected readonly bars = computed(() =>
    this.values().map((v, i) => {
      const h = Math.round(v * PX_PER_MILLION);
      return { label: this.months()[i], v, x: 56 + i * 68, h, y: BASELINE - h };
    }),
  );
  protected readonly latest = computed(() => this.bars()[this.bars().length - 1]);
}
