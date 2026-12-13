import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AlertTriangle, Loader2, LucideAngularModule } from 'lucide-angular';
import { AssetsApi } from '../../../core/api/assets.api';
import { AssetDetailDto } from '../../../core/models';
import { ToastService } from '../../../core/services/toast.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { extractApiError, getFieldError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-retire-asset-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      [isOpen]="isOpen()"
      [title]="'Retire ' + asset().assetTag"
      subtitle="Permanently retire this asset from active service"
      size="sm"
      [dirty]="form.dirty"
      (close)="closed.emit()"
    >
      <div class="mb-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        <lucide-icon [img]="AlertTriangle" class="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>Retiring an asset cannot be undone. Retired assets become read-only and cannot be assigned or edited.</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4" novalidate>
        @if (formError()) {
          <div role="alert" class="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {{ formError() }}
          </div>
        }

        <div>
          <label for="retire-reason" class="block text-sm font-medium text-slate-700">
            Reason <span class="text-red-500">*</span>
          </label>
          <textarea
            id="retire-reason"
            rows="3"
            formControlName="reason"
            placeholder="e.g. End of life, beyond economical repair..."
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          ></textarea>
          @if (getError(); as err) {
            <p class="mt-1 text-xs text-red-600">{{ err }}</p>
          }
        </div>

        <div class="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
          <button
            type="button"
            [disabled]="submitting()"
            (click)="closed.emit()"
            class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            [disabled]="submitting()"
            class="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-60"
          >
            @if (submitting()) {
              <lucide-icon [img]="Loader2" class="h-4 w-4 animate-spin" />
            }
            Retire asset
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class RetireAssetModalComponent {
  // #region Fields

  protected readonly AlertTriangle = AlertTriangle;
  protected readonly Loader2 = Loader2;

  private readonly fb = inject(FormBuilder);
  private readonly assetsApi = inject(AssetsApi);
  private readonly toastService = inject(ToastService);

  readonly isOpen = input(false);
  readonly asset = input.required<AssetDetailDto>();

  readonly closed = output<void>();
  readonly completed = output<void>();

  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly serverErrors = signal<Record<string, string[]>>({});

  protected readonly form = this.fb.nonNullable.group({
    reason: ['', [Validators.required, Validators.maxLength(500)]],
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.formError.set(null);
        this.serverErrors.set({});
        this.form.reset({ reason: '' });
        this.form.markAsPristine();
      }
    });
  }

  // #endregion

  // #region Public Methods

  protected onSubmit(): void {
    this.formError.set(null);
    this.serverErrors.set({});

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.assetsApi
      .retire(this.asset().id, { reason: this.form.controls.reason.value.trim() })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.toastService.success('Asset retired.');
          this.completed.emit();
        },
        error: (err: unknown) => {
          this.submitting.set(false);
          const parsed = extractApiError(err, 'Failed to retire asset.');
          this.serverErrors.set(parsed.fieldErrors);
          this.formError.set(parsed.message);
        },
      });
  }

  protected getError(): string | null {
    const serverErr = getFieldError(this.serverErrors(), 'reason');
    if (serverErr) {
      return serverErr;
    }
    const control = this.form.controls.reason;
    if (!control.touched || control.valid) {
      return null;
    }
    if (control.hasError('required')) {
      return 'Reason is required.';
    }
    return 'Reason is too long.';
  }

  // #endregion
}
