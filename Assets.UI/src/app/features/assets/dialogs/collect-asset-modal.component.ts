import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Info, Loader2, LucideAngularModule } from 'lucide-angular';
import { AssignmentsApi } from '../../../core/api/assignments.api';
import { ASSET_CONDITIONS, AssetCondition, AssetDetailDto } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { LocalDateTimePipe } from '../../../shared/pipes/local-date-time.pipe';
import {
  localDateTimeInputToIso,
  parseUtc,
  toLocalDateTimeInputValue,
} from '../../../shared/utils/date.util';
import { extractApiError, getFieldError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-collect-asset-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent, LocalDateTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      [isOpen]="isOpen()"
      [title]="'Collect ' + asset().assetTag + ' · ' + asset().name"
      subtitle="Record asset return condition and any damage found"
      size="md"
      [dirty]="form.dirty"
      (close)="closed.emit()"
    >
      @if (asset().currentAssignment; as ca) {
        <div class="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p class="text-xs text-slate-500">Currently held by</p>
              <p class="font-semibold text-slate-900">
                {{ ca.employeeCode }} · {{ ca.employeeName }}
              </p>
              <p class="text-xs text-slate-500">Since {{ ca.assignedOn | localDateTime }}</p>
            </div>
            <div class="text-left sm:text-right">
              <p class="text-xs text-slate-500">Collected by</p>
              <p class="font-medium text-slate-800">{{ currentUser()?.fullName }}</p>
            </div>
          </div>
        </div>
      }

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4" novalidate>
        @if (formError()) {
          <div role="alert" class="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {{ formError() }}
          </div>
        }

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="collect-date" class="block text-sm font-medium text-slate-700">
              Returned on <span class="text-red-500">*</span>
            </label>
            <input
              id="collect-date"
              type="datetime-local"
              formControlName="returnedOn"
              class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            @if (getError('returnedOn'); as err) {
              <p class="mt-1 text-xs text-red-600">{{ err }}</p>
            }
          </div>

          <div>
            <label for="collect-condition" class="block text-sm font-medium text-slate-700">
              Condition at return <span class="text-red-500">*</span>
            </label>
            <select
              id="collect-condition"
              formControlName="conditionAtReturn"
              (change)="onConditionChange()"
              class="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              @for (cond of conditions; track cond) {
                <option [value]="cond">{{ formatEnumLabel(cond) }}</option>
              }
            </select>
            @if (getError('conditionAtReturn'); as err) {
              <p class="mt-1 text-xs text-red-600">{{ err }}</p>
            }
          </div>
        </div>

        <div>
          <label class="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              formControlName="hasDamage"
              (change)="onDamageToggle()"
              class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Damage or issue found
          </label>
        </div>

        @if (hasDamageChecked()) {
          <div>
            <label for="collect-damage-notes" class="block text-sm font-medium text-slate-700">
              Damage notes <span class="text-red-500">*</span>
            </label>
            <textarea
              id="collect-damage-notes"
              rows="2"
              formControlName="damageNotes"
              placeholder="Describe the damage or issue found..."
              class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            ></textarea>
            @if (getError('damageNotes'); as err) {
              <p class="mt-1 text-xs text-red-600">{{ err }}</p>
            }
          </div>
        }

        <div>
          <label for="collect-remarks" class="block text-sm font-medium text-slate-700">Remarks</label>
          <textarea
            id="collect-remarks"
            rows="2"
            formControlName="remarks"
            placeholder="Optional return remarks"
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          ></textarea>
          @if (getError('remarks'); as err) {
            <p class="mt-1 text-xs text-red-600">{{ err }}</p>
          }
        </div>

        <!-- Live resulting status hint -->
        <div
          class="flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs font-medium"
          [class]="
            willBecomeAvailable()
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          "
        >
          <lucide-icon [img]="Info" class="h-4 w-4 shrink-0" />
          <span>
            {{ willBecomeAvailable() ? 'Asset will become Available' : 'Asset will move to Under repair' }}
          </span>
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
            class="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60"
          >
            @if (submitting()) {
              <lucide-icon [img]="Loader2" class="h-4 w-4 animate-spin" />
            }
            Collect asset
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class CollectAssetModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;
  protected readonly Info = Info;
  protected readonly conditions = ASSET_CONDITIONS;

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly assignmentsApi = inject(AssignmentsApi);
  private readonly toastService = inject(ToastService);

  readonly isOpen = input(false);
  readonly asset = input.required<AssetDetailDto>();

  readonly closed = output<void>();
  readonly collected = output<void>();

  protected readonly currentUser = this.authService.currentUser;
  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly serverErrors = signal<Record<string, string[]>>({});
  protected readonly selectedCondition = signal<AssetCondition>('Good');
  protected readonly hasDamageChecked = signal(false);

  protected readonly willBecomeAvailable = computed(
    () => this.selectedCondition() === 'New' || this.selectedCondition() === 'Good',
  );

  protected readonly form = this.fb.nonNullable.group({
    returnedOn: [toLocalDateTimeInputValue(), [Validators.required]],
    conditionAtReturn: ['Good' as AssetCondition, [Validators.required]],
    hasDamage: [false],
    damageNotes: ['', [Validators.maxLength(1000)]],
    remarks: ['', [Validators.maxLength(1000)]],
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.formError.set(null);
        this.serverErrors.set({});
        this.form.reset({
          returnedOn: toLocalDateTimeInputValue(),
          conditionAtReturn: 'Good',
          hasDamage: false,
          damageNotes: '',
          remarks: '',
        });
        this.selectedCondition.set('Good');
        this.hasDamageChecked.set(false);
        this.form.controls.damageNotes.clearValidators();
        this.form.controls.damageNotes.updateValueAndValidity({ emitEvent: false });
        this.form.markAsPristine();
      }
    });
  }

  // #endregion

  // #region Public Methods

  protected onConditionChange(): void {
    const cond = this.form.controls.conditionAtReturn.value;
    this.selectedCondition.set(cond);
    this.validateDamageConsistency();
  }

  protected onDamageToggle(): void {
    const checked = this.form.controls.hasDamage.value;
    this.hasDamageChecked.set(checked);

    const damageCtrl = this.form.controls.damageNotes;
    if (checked) {
      damageCtrl.setValidators([Validators.required, Validators.maxLength(1000)]);
      const cond = this.form.controls.conditionAtReturn.value;
      if (cond === 'New' || cond === 'Good') {
        this.form.controls.conditionAtReturn.setValue('MinorDamage');
        this.selectedCondition.set('MinorDamage');
      }
    } else {
      damageCtrl.setValidators([Validators.maxLength(1000)]);
      damageCtrl.setValue('');
    }
    damageCtrl.updateValueAndValidity({ emitEvent: false });
    this.validateDamageConsistency();
  }

  protected onSubmit(): void {
    this.formError.set(null);
    this.serverErrors.set({});

    this.validateDates();
    this.validateDamageConsistency();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const assignmentId = this.asset().currentAssignment?.id;
    if (!assignmentId) {
      this.formError.set('No active assignment found for this asset.');
      return;
    }

    const raw = this.form.getRawValue();
    this.submitting.set(true);

    this.assignmentsApi
      .returnAsset(assignmentId, {
        returnedOn: localDateTimeInputToIso(raw.returnedOn),
        conditionAtReturn: raw.conditionAtReturn,
        hasDamage: raw.hasDamage,
        damageNotes: raw.hasDamage ? raw.damageNotes.trim() : null,
        remarks: raw.remarks.trim() || null,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.toastService.success('Asset collected successfully.');
          this.collected.emit();
        },
        error: (err: unknown) => {
          this.submitting.set(false);
          const parsed = extractApiError(err, 'Failed to collect asset.');
          this.serverErrors.set(parsed.fieldErrors);
          this.formError.set(parsed.message);
        },
      });
  }

  protected getError(
    field: 'returnedOn' | 'conditionAtReturn' | 'damageNotes' | 'remarks',
  ): string | null {
    const serverErr = getFieldError(this.serverErrors(), field);
    if (serverErr) {
      return serverErr;
    }

    const control = this.form.controls[field];
    if (!control.touched || control.valid) {
      return null;
    }
    if (control.hasError('required')) {
      return field === 'damageNotes' ? 'Damage notes are required.' : 'This field is required.';
    }
    if (control.hasError('beforeAssigned')) {
      return 'Return date cannot be before the assigned date.';
    }
    if (control.hasError('future')) {
      return 'Return date cannot be in the future.';
    }
    if (control.hasError('damagedGood')) {
      return 'Condition cannot be New or Good when damage is reported.';
    }
    if (control.hasError('maxlength')) {
      return 'Cannot exceed 1000 characters.';
    }
    return null;
  }

  protected formatEnumLabel(value: string): string {
    return value.replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  // #endregion

  // #region Private Methods

  private validateDates(): void {
    const returnedRaw = this.form.controls.returnedOn.value;
    const ctrl = this.form.controls.returnedOn;
    if (!returnedRaw) {
      return;
    }

    const returnedDate = new Date(returnedRaw);
    const assignedDate = parseUtc(this.asset().currentAssignment?.assignedOn);

    if (assignedDate && returnedDate.getTime() < assignedDate.getTime() - 60_000) {
      ctrl.setErrors({ beforeAssigned: true });
      return;
    }
    if (returnedDate.getTime() > Date.now() + 60_000) {
      ctrl.setErrors({ future: true });
      return;
    }
    if (ctrl.hasError('beforeAssigned') || ctrl.hasError('future')) {
      ctrl.setErrors(null);
    }
  }

  private validateDamageConsistency(): void {
    const hasDamage = this.form.controls.hasDamage.value;
    const condCtrl = this.form.controls.conditionAtReturn;
    const cond = condCtrl.value;

    if (hasDamage && (cond === 'New' || cond === 'Good')) {
      condCtrl.setErrors({ damagedGood: true });
    } else if (condCtrl.hasError('damagedGood')) {
      condCtrl.setErrors(null);
    }
  }

  // #endregion
}
