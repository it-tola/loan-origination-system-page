import { Injectable, computed, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Loading {
  private readonly _pendingCount = signal(0);

  readonly pendingCount = this._pendingCount.asReadonly();
  readonly isLoading = computed(() => this._pendingCount() > 0);

  start(): void {
    this._pendingCount.update((count) => count + 1);
  }

  stop(): void {
    this._pendingCount.update((count) => Math.max(0, count - 1));
  }

  reset(): void {
    this._pendingCount.set(0);
  }
}
