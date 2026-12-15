import {
  ChangeDetectionStrategy,
  Component,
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
import { EmployeeDto } from '../../../../core/models';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { getFieldError } from '../../../../shared/utils/error.util';
import { EmployeesActions } from '../../state/employees.actions';
import {
  selectEmployeeSaveError,
  selectEmployeeSaveStatus,
  selectLastSavedEmployee,
} from '../../state/employees.selectors';

@Component({
  selector: 'app-employee-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './employee-form-modal.component.html',
})
export class EmployeeFormModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;

  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  readonly isOpen = input(false);
  readonly employee = input<EmployeeDto | null>(null);

  readonly closed = output<void>();
  readonly saved = output<EmployeeDto>();

  private readonly saveStatus = this.store.selectSignal(selectEmployeeSaveStatus);
  private readonly saveError = this.store.selectSignal(selectEmployeeSaveError);
  private readonly lastSavedEmployee = this.store.selectSignal(selectLastSavedEmployee);

  protected readonly submitting = computed(() => this.saveStatus() === 'pending');
  protected readonly serverErrors = computed(() => this.saveError()?.fieldErrors ?? {});
  protected readonly formError = computed(() => {
    const err = this.saveError();
    if (err && Object.keys(err.fieldErrors).length === 0) {
      return err.message;
    }
    return null;
  });

  protected readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    phone: ['', [Validators.maxLength(30)]],
    department: ['', [Validators.required, Validators.maxLength(150)]],
    designation: ['', [Validators.required, Validators.maxLength(150)]],
    isActive: [true],
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        const emp = this.employee();
        untracked(() => {
          this.store.dispatch(EmployeesActions.resetSaveStatus());
          this.form.reset({
            fullName: emp?.fullName ?? '',
            email: emp?.email ?? '',
            phone: emp?.phone ?? '',
            department: emp?.department ?? '',
            designation: emp?.designation ?? '',
            isActive: emp?.isActive ?? true,
          });
          this.form.markAsPristine();
        });
      }
    });

    effect(() => {
      const saved = this.lastSavedEmployee();
      if (this.saveStatus() === 'succeeded' && saved && untracked(() => this.isOpen())) {
        untracked(() => {
          this.store.dispatch(EmployeesActions.resetSaveStatus());
          this.saved.emit(saved);
        });
      }
    });
  }

  // #endregion

  // #region Public Methods

  protected onSubmit(): void {
    this.store.dispatch(EmployeesActions.resetSaveStatus());

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const existing = this.employee();

    if (existing) {
      this.store.dispatch(
        EmployeesActions.updateEmployee({
          id: existing.id,
          request: {
            fullName: raw.fullName.trim(),
            email: raw.email.trim(),
            phone: raw.phone.trim() || null,
            department: raw.department.trim(),
            designation: raw.designation.trim(),
            isActive: raw.isActive,
          },
        }),
      );
    } else {
      this.store.dispatch(
        EmployeesActions.createEmployee({
          request: {
            fullName: raw.fullName.trim(),
            email: raw.email.trim(),
            phone: raw.phone.trim() || null,
            department: raw.department.trim(),
            designation: raw.designation.trim(),
          },
        }),
      );
    }
  }

  protected getError(
    field: 'fullName' | 'email' | 'phone' | 'department' | 'designation',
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
      return 'This field is required.';
    }
    if (control.hasError('email')) {
      return 'Enter a valid email address.';
    }
    if (control.hasError('minlength')) {
      return 'Must be at least 2 characters.';
    }
    if (control.hasError('maxlength')) {
      return 'Exceeds maximum length.';
    }
    return null;
  }

  // #endregion
}
