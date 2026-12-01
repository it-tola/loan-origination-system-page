import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const MAX = 300;     // y-axis top value
const TOP = 20;      // svg y of the top gridline
const PLOT_H = 120;  // px between 300 and 75
const yOf = (v: number) => +(TOP + ((MAX - v) * PLOT_H) / 225).toFixed(1);

@Component({
  selector: 'app-trend-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <article class="bg-light-surface border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-4">
      <header class="flex items-center justify-between">
        <div>
          <h2 class="font-title text-title-md text-light-on-surface">Monthly Loan Application Trends</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant">Submitted volume across {{ rangeLabel() }}</p>
        </div>
        <span class="font-label text-label-sm text-light-secondary tabular-nums">Peak: {{ peak().v }} ({{ peak().label }})</span>
      </header>

      <svg viewBox="0 0 520 180" class="w-full h-44" role="img" aria-label="Monthly Loan Application Trends line chart">
        @for (g of grid; track g.v; let last = $last) {
          <line x1="40" x2="500" [attr.y1]="g.y" [attr.y2]="g.y"
                [class]="last ? 'stroke-light-surface-container-highest' : 'stroke-light-outline-variant'" [attr.stroke-dasharray]="last ? null : '3 3'" />
          <text [attr.x]="g.v < 100 ? 14 : 8" [attr.y]="g.y + 4" font-size="11" class="fill-light-outline">{{ g.v }}</text>
        }
        <polygon [attr.points]="areaPoints()" class="fill-light-secondary-container" opacity="0.55" />
        <polyline fill="none" class="stroke-light-secondary" stroke-width="2.5" [attr.points]="linePoints()" />
        @for (p of points(); track p.label; let last = $last) {
          <circle [attr.cx]="p.x" [attr.cy]="p.y" [attr.r]="last ? 4.5 : 4" [class]="last ? 'fill-light-secondary' : 'fill-light-primary'" />
          <text [attr.x]="p.x - 10" y="162" font-size="11"
                [class]="last ? 'fill-light-on-surface' : 'fill-light-on-surface-variant'" [attr.font-weight]="last ? 600 : null">{{ p.label }}</text>
        }
      </svg>
    </article>
  `,
})
export class TrendChart {
  readonly months = input.required<string[]>();
  readonly values = input.required<number[]>();

  protected readonly grid = [300, 225, 150, 75].map((v) => ({ v, y: yOf(v) }));

  protected readonly points = computed(() =>
    this.values().map((v, i) => ({ label: this.months()[i], v, x: 60 + i * 84, y: yOf(v) })),
  );
  protected readonly peak = computed(() => this.points().reduce((a, b) => (b.v > a.v ? b : a)));
  protected readonly linePoints = computed(() => this.points().map((p) => `${p.x},${p.y}`).join(' '));
  protected readonly areaPoints = computed(() => {
    const pts = this.points();
    return `${this.linePoints()} ${pts[pts.length - 1].x},140 ${pts[0].x},140`;
  });
  protected readonly rangeLabel = computed(() => {
    const m = this.months();
    return `${m[0]} – ${m[m.length - 1]} 2026`;
  });
}
