import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Info, Loader2, LucideAngularModule } from 'lucide-angular';
import { ASSET_CONDITIONS, AssetCondition, AssetDetailDto } from '../../../../core/models';
import { AuthService } from '../../../../core/services/auth.service';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { LocalDateTimePipe } from '../../../../shared/pipes/local-date-time.pipe';
import {
  localDateTimeInputToIso,
  parseUtc,
  toLocalDateTimeInputValue,
} from '../../../../shared/utils/date.util';
import { getFieldError } from '../../../../shared/utils/error.util';
import { AssignmentsActions } from '../../../assignments/state/assignments.actions';
import {
  selectAssignmentOperationError,
  selectAssignmentOperationStatus,
} from '../../../assignments/state/assignments.selectors';

@Component({
  selector: 'app-collect-asset-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent, LocalDateTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './collect-asset-modal.component.html',
})
export class CollectAssetModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;
  protected readonly Info = Info;
  protected readonly conditions = ASSET_CONDITIONS;

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly store = inject(Store);

  readonly isOpen = input(false);
  readonly asset = input.required<AssetDetailDto>();

  readonly closed = output<void>();
  readonly collected = output<void>();

  private readonly operationStatus = this.store.selectSignal(selectAssignmentOperationStatus);
  private readonly operationError = this.store.selectSignal(selectAssignmentOperationError);
  private readonly clientError = signal<string | null>(null);

  protected readonly currentUser = this.authService.currentUser;
  protected readonly submitting = computed(() => this.operationStatus() === 'pending');
  protected readonly formError = computed(
    () => this.clientError() ?? this.operationError()?.message ?? null,
  );
  protected readonly serverErrors = computed(() => this.operationError()?.fieldErrors ?? {});
  protected readonly selectedCondition = signal<AssetCondition>('Good');
  protected readonly hasDamageChecked = signal(false);

  protected readonly willBecomeAvailable = computed(
    () =>
      this.selectedCondition() === 'New' ||
      this.selectedCondition() === 'Good' ||
      this.selectedCondition() === 'Refurbished',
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
        untracked(() => {
          this.clientError.set(null);
          this.store.dispatch(AssignmentsActions.resetOperationStatus());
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
        });
      }
    });

    effect(() => {
      if (this.operationStatus() === 'succeeded' && untracked(() => this.isOpen())) {
        untracked(() => {
          this.store.dispatch(AssignmentsActions.resetOperationStatus());
          this.collected.emit();
        });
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
      if (cond === 'New' || cond === 'Good' || cond === 'Refurbished') {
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
    this.clientError.set(null);
    this.store.dispatch(AssignmentsActions.resetOperationStatus());

    this.validateDates();
    this.validateDamageConsistency();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const assignmentId = this.asset().currentAssignment?.id;
    if (!assignmentId) {
      this.clientError.set('No active assignment found for this asset.');
      return;
    }

    const raw = this.form.getRawValue();
    this.store.dispatch(
      AssignmentsActions.returnAsset({
        assignmentId,
        request: {
          returnedOn: localDateTimeInputToIso(raw.returnedOn),
          conditionAtReturn: raw.conditionAtReturn,
          hasDamage: raw.hasDamage,
          damageNotes: raw.hasDamage ? raw.damageNotes.trim() : null,
          remarks: raw.remarks.trim() || null,
        },
      }),
    );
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
      return 'Condition cannot be New, Good, or Refurbished when damage is reported.';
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

    if (hasDamage && (cond === 'New' || cond === 'Good' || cond === 'Refurbished')) {
      condCtrl.setErrors({ damagedGood: true });
    } else if (condCtrl.hasError('damagedGood')) {
      condCtrl.setErrors(null);
    }
  }

  // #endregion
}
