import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const STATUS_CLASSES: Record<string, string> = {
  UNDERWRITING: 'bg-info-container text-on-info-container',
  KYC_REVIEW: 'bg-warning-container text-on-warning-container',
  PENDING: 'bg-warning-container text-on-warning-container',
  APPROVED: 'bg-success-container text-on-success-container',
  DISBURSED: 'bg-success-container text-on-success-container',
  POSTED: 'bg-success-container text-on-success-container',
  REJECTED: 'bg-danger-container text-on-danger-container',
};

@Component({
  selector: 'app-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm" [class]="classes()">{{ value() }}</span>`,
})
export class StatusBadge {
  readonly value = input.required<string>();
  protected readonly classes = computed(
    () => STATUS_CLASSES[this.value()] ?? 'bg-light-surface-container text-light-on-surface-variant',
  );
}
