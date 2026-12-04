import { Injectable, signal } from '@angular/core';

export type NotificationLevel = 'success' | 'info' | 'warning' | 'error';

export interface NotificationItem {
  id: string;
  level: NotificationLevel;
  title?: string;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class Notification {
  private readonly _items = signal<NotificationItem[]>([]);
  private nextId = 0;

  readonly items = this._items.asReadonly();

  success(message: string, title = 'Success', autoCloseMs = 4500): string {
    return this.push('success', message, title, autoCloseMs);
  }

  info(message: string, title = 'Notice', autoCloseMs = 4500): string {
    return this.push('info', message, title, autoCloseMs);
  }

  warning(message: string, title = 'Warning', autoCloseMs = 6000): string {
    return this.push('warning', message, title, autoCloseMs);
  }

  error(message: string, title = 'Error', autoCloseMs = 7000): string {
    return this.push('error', message, title, autoCloseMs);
  }

  dismiss(id: string): void {
    this._items.update((list) => list.filter((item) => item.id !== id));
  }

  clear(): void {
    this._items.set([]);
  }

  private push(level: NotificationLevel, message: string, title: string, autoCloseMs: number): string {
    const id = `toast-${++this.nextId}`;
    this._items.update((list) => [...list.slice(-3), { id, level, title, message }]);
    if (autoCloseMs > 0 && typeof window !== 'undefined') {
      window.setTimeout(() => this.dismiss(id), autoCloseMs);
    }
    return id;
  }
}
