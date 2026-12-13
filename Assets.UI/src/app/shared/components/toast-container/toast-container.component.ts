import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  LucideAngularModule,
  LucideIconData,
  X,
} from 'lucide-angular';
import { ToastService, ToastType } from '../../../core/services/toast.service';

const TOAST_STYLES: Record<ToastType, { container: string; iconColor: string; icon: LucideIconData }> = {
  success: {
    container: 'border-emerald-200 bg-white text-slate-800',
    iconColor: 'text-emerald-600',
    icon: CheckCircle2,
  },
  error: {
    container: 'border-red-200 bg-white text-slate-800',
    iconColor: 'text-red-600',
    icon: AlertCircle,
  },
  warning: {
    container: 'border-amber-200 bg-white text-slate-800',
    iconColor: 'text-amber-600',
    icon: AlertTriangle,
  },
  info: {
    container: 'border-indigo-200 bg-white text-slate-800',
    iconColor: 'text-indigo-600',
    icon: Info,
  },
};

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="pointer-events-none fixed top-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      aria-live="polite"
    >
      @for (toast of toastService.toasts(); track toast.id) {
        @let style = getStyle(toast.type);
        <div
          class="pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg transition-all"
          [class]="style.container"
          role="status"
        >
          <lucide-icon [img]="style.icon" class="mt-0.5 h-5 w-5 shrink-0" [class]="style.iconColor" />
          <p class="flex-1 text-sm font-medium leading-snug text-slate-800">{{ toast.message }}</p>
          <button
            type="button"
            (click)="toastService.dismiss(toast.id)"
            aria-label="Dismiss notification"
            class="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <lucide-icon [img]="X" class="h-4 w-4" />
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  // #region Fields

  protected readonly toastService = inject(ToastService);
  protected readonly X = X;

  // #endregion

  // #region Public Methods

  protected getStyle(type: ToastType) {
    return TOAST_STYLES[type];
  }

  // #endregion
}
