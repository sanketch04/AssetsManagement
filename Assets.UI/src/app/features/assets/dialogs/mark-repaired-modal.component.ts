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
import { Loader2, LucideAngularModule } from 'lucide-angular';
import { AssetsApi } from '../../../core/api/assets.api';
import { AssetCondition, AssetDetailDto, REPAIRED_CONDITIONS } from '../../../core/models';
import { ToastService } from '../../../core/services/toast.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { extractApiError, getFieldError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-mark-repaired-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      [isOpen]="isOpen()"
      [title]="'Mark ' + asset().assetTag + ' as repaired'"
      subtitle="Return this asset to Available status"
      size="sm"
      [dirty]="form.dirty"
      (close)="closed.emit()"
    >
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4" novalidate>
        @if (formError()) {
          <div role="alert" class="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {{ formError() }}
          </div>
        }

        <div>
          <label for="repaired-condition" class="block text-sm font-medium text-slate-700">
            Condition after repair <span class="text-red-500">*</span>
          </label>
          <select
            id="repaired-condition"
            formControlName="condition"
            class="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            @for (cond of repairedConditions; track cond) {
              <option [value]="cond">{{ cond }}</option>
            }
          </select>
          @if (getError('condition'); as err) {
            <p class="mt-1 text-xs text-red-600">{{ err }}</p>
          }
        </div>

        <div>
          <label for="repaired-notes" class="block text-sm font-medium text-slate-700">Notes</label>
          <textarea
            id="repaired-notes"
            rows="3"
            formControlName="notes"
            placeholder="Optional repair details or vendor notes"
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          ></textarea>
          @if (getError('notes'); as err) {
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
            class="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            @if (submitting()) {
              <lucide-icon [img]="Loader2" class="h-4 w-4 animate-spin" />
            }
            Mark repaired
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class MarkRepairedModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;
  protected readonly repairedConditions = REPAIRED_CONDITIONS;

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
    condition: ['Good' as AssetCondition, [Validators.required]],
    notes: ['', [Validators.maxLength(1000)]],
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.formError.set(null);
        this.serverErrors.set({});
        this.form.reset({ condition: 'Good', notes: '' });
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

    const raw = this.form.getRawValue();
    this.submitting.set(true);
    this.assetsApi
      .markRepaired(this.asset().id, {
        condition: raw.condition,
        notes: raw.notes.trim() || null,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.toastService.success('Asset marked as repaired.');
          this.completed.emit();
        },
        error: (err: unknown) => {
          this.submitting.set(false);
          const parsed = extractApiError(err, 'Failed to mark asset as repaired.');
          this.serverErrors.set(parsed.fieldErrors);
          this.formError.set(parsed.message);
        },
      });
  }

  protected getError(field: 'condition' | 'notes'): string | null {
    const serverErr = getFieldError(this.serverErrors(), field);
    if (serverErr) {
      return serverErr;
    }
    const control = this.form.controls[field];
    if (!control.touched || control.valid) {
      return null;
    }
    return 'Invalid value.';
  }

  // #endregion
}
