import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  // #region Fields

  private nextId = 1;
  private readonly _toasts = signal<ToastItem[]>([]);
  readonly toasts = this._toasts.asReadonly();

  // #endregion

  // #region Public Methods

  success(message: string): void {
    this.show('success', message);
  }

  error(message: string): void {
    this.show('error', message, 5500);
  }

  warning(message: string): void {
    this.show('warning', message, 5000);
  }

  info(message: string): void {
    this.show('info', message);
  }

  dismiss(id: number): void {
    this._toasts.update((items) => items.filter((t) => t.id !== id));
  }

  // #endregion

  // #region Private Methods

  private show(type: ToastType, message: string, durationMs = 4000): void {
    const text = message.trim();
    if (!text) {
      return;
    }

    const id = this.nextId++;
    this._toasts.update((items) => [...items, { id, type, message: text }]);

    setTimeout(() => {
      this.dismiss(id);
    }, durationMs);
  }

  // #endregion
}
