import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const BASELINE = 120;

@Component({
  selector: 'app-decision-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <article class="bg-light-surface border border-light-outline-variant rounded-lg p-5 shadow-sm flex flex-col gap-4">
      <header class="flex items-center justify-between">
        <div>
          <h2 class="font-title text-title-md text-light-on-surface">Approval vs Rejection Trends</h2>
          <p class="font-body text-body-sm text-light-on-surface-variant">Underwriting committee monthly outcomes</p>
        </div>
        <div class="flex items-center gap-3 text-label-sm font-label">
          <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-success"></span>Approved</span>
          <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-danger"></span>Rejected</span>
        </div>
      </header>

      <svg viewBox="0 0 480 150" class="w-full h-36" role="img" aria-label="Approval vs Rejection Trends chart">
        <line x1="36" y1="120" x2="464" y2="120" class="stroke-light-surface-container-highest" />
        @for (g of groups(); track g.label; let last = $last) {
          <rect width="18" rx="3" class="fill-success" [attr.x]="g.x" [attr.y]="g.approvedY" [attr.height]="g.approved" />
          <rect width="18" rx="3" class="fill-danger" [attr.x]="g.x + 22" [attr.y]="g.rejectedY" [attr.height]="g.rejected" />
          <text [attr.x]="g.x + 10" y="138" font-size="11"
                [class]="last ? 'fill-light-on-surface' : 'fill-light-on-surface-variant'" [attr.font-weight]="last ? 600 : null">{{ g.label }}</text>
        }
      </svg>
    </article>
  `,
})
export class DecisionChart {
  readonly months = input.required<string[]>();
  readonly approved = input.required<number[]>();
  readonly rejected = input.required<number[]>();

  protected readonly groups = computed(() =>
    this.months().map((label, i) => ({
      label,
      x: 52 + i * 68,
      approved: this.approved()[i],
      approvedY: BASELINE - this.approved()[i],
      rejected: this.rejected()[i],
      rejectedY: BASELINE - this.rejected()[i],
    })),
  );
}
