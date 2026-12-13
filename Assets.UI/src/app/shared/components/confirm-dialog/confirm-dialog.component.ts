import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { AlertTriangle, Loader2, LucideAngularModule } from 'lucide-angular';
import { ModalComponent } from '../modal/modal.component';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [ModalComponent, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [isOpen]="isOpen()" [title]="title()" size="sm" (close)="cancel.emit()">
      <div class="flex items-start gap-3">
        @if (tone() === 'danger') {
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <lucide-icon [img]="AlertTriangle" class="h-5 w-5" />
          </div>
        }
        <p class="text-sm leading-relaxed text-slate-600">{{ message() }}</p>
      </div>

      <div class="mt-6 flex items-center justify-end gap-2.5">
        <button
          type="button"
          [disabled]="loading()"
          (click)="cancel.emit()"
          class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {{ cancelLabel() }}
        </button>
        <button
          type="button"
          [disabled]="loading()"
          (click)="confirm.emit()"
          class="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          [class]="tone() === 'danger' ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500' : 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500'"
        >
          @if (loading()) {
            <lucide-icon [img]="Loader2" class="h-4 w-4 animate-spin" />
          }
          {{ confirmLabel() }}
        </button>
      </div>
    </app-modal>
  `,
})
export class ConfirmDialogComponent {
  // #region Fields

  protected readonly AlertTriangle = AlertTriangle;
  protected readonly Loader2 = Loader2;

  readonly isOpen = input(false);
  readonly title = input('Confirm action');
  readonly message = input.required<string>();
  readonly confirmLabel = input('Confirm');
  readonly cancelLabel = input('Cancel');
  readonly tone = input<'danger' | 'primary'>('danger');
  readonly loading = input(false);

  readonly confirm = output<void>();
  readonly cancel = output<void>();

  // #endregion
}
