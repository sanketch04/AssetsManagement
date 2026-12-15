import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  effect,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Loader2, LucideAngularModule } from 'lucide-angular';
import { ASSET_CONDITIONS, AssetCondition, AssetDetailDto } from '../../../../core/models';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import {
  SearchableSelectComponent,
  SelectOption,
} from '../../../../shared/components/searchable-select/searchable-select.component';
import { localDateTimeInputToIso, toLocalDateTimeInputValue } from '../../../../shared/utils/date.util';
import { getFieldError } from '../../../../shared/utils/error.util';
import { AssignmentsActions } from '../../../assignments/state/assignments.actions';
import {
  selectAssignmentEmployees,
  selectAssignmentOperationError,
  selectAssignmentOperationStatus,
} from '../../../assignments/state/assignments.selectors';

@Component({
  selector: 'app-assign-asset-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent, SearchableSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './assign-asset-modal.component.html',
})
export class AssignAssetModalComponent implements OnInit {
  // #region Fields

  protected readonly Loader2 = Loader2;
  protected readonly conditions = ASSET_CONDITIONS;

  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  readonly isOpen = input(false);
  readonly asset = input.required<AssetDetailDto>();

  readonly closed = output<void>();
  readonly assigned = output<void>();

  private readonly employees = this.store.selectSignal(selectAssignmentEmployees);
  private readonly operationStatus = this.store.selectSignal(selectAssignmentOperationStatus);
  private readonly operationError = this.store.selectSignal(selectAssignmentOperationError);

  protected readonly submitting = computed(() => this.operationStatus() === 'pending');
  protected readonly formError = computed(() => this.operationError()?.message ?? null);
  protected readonly serverErrors = computed(() => this.operationError()?.fieldErrors ?? {});

  protected readonly employeeOptions = computed<SelectOption<number>[]>(() =>
    this.employees().map((e) => ({
      value: e.id,
      label: `${e.employeeCode} · ${e.fullName}`,
      secondary: `${e.department} · ${e.designation}`,
      searchText: `${e.employeeCode} ${e.fullName} ${e.department} ${e.email}`,
    })),
  );

  protected readonly form = this.fb.group({
    employeeId: [null as number | null, [Validators.required]],
    assignedOn: [toLocalDateTimeInputValue(), [Validators.required]],
    conditionAtIssue: ['Good' as AssetCondition, [Validators.required]],
    remarks: ['', [Validators.maxLength(1000)]],
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        untracked(() => {
          this.store.dispatch(AssignmentsActions.resetOperationStatus());
          this.form.reset({
            employeeId: null,
            assignedOn: toLocalDateTimeInputValue(),
            conditionAtIssue: this.asset().currentCondition,
            remarks: '',
          });
          this.form.markAsPristine();
        });
      }
    });

    effect(() => {
      if (this.operationStatus() === 'succeeded' && untracked(() => this.isOpen())) {
        untracked(() => {
          this.store.dispatch(AssignmentsActions.resetOperationStatus());
          this.assigned.emit();
        });
      }
    });
  }

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.store.dispatch(AssignmentsActions.loadEmployeeDropdown({ notifyOnError: true }));
  }

  protected onSubmit(): void {
    this.store.dispatch(AssignmentsActions.resetOperationStatus());

    const raw = this.form.getRawValue();
    if (raw.assignedOn) {
      const chosen = new Date(raw.assignedOn);
      if (chosen.getTime() > Date.now() + 60_000) {
        this.form.controls.assignedOn.setErrors({ future: true });
      } else if (this.form.controls.assignedOn.hasError('future')) {
        this.form.controls.assignedOn.setErrors(null);
      }
    }

    if (this.form.invalid || !raw.employeeId) {
      this.form.markAllAsTouched();
      return;
    }

    this.store.dispatch(
      AssignmentsActions.assignAsset({
        request: {
          assetId: this.asset().id,
          employeeId: raw.employeeId,
          assignedOn: localDateTimeInputToIso(raw.assignedOn),
          conditionAtIssue: raw.conditionAtIssue ?? this.asset().currentCondition,
          remarks: raw.remarks?.trim() || null,
        },
      }),
    );
  }

  protected getError(field: 'employeeId' | 'assignedOn' | 'remarks'): string | null {
    const serverErr = getFieldError(this.serverErrors(), field);
    if (serverErr) {
      return serverErr;
    }
    const control = this.form.controls[field];
    if (!control.touched || control.valid) {
      return null;
    }
    if (control.hasError('required')) {
      return field === 'employeeId' ? 'Please select an employee.' : 'This field is required.';
    }
    if (control.hasError('future')) {
      return 'Assigned date cannot be in the future.';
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
}
