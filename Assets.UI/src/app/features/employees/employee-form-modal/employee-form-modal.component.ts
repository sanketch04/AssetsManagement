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
import { EmployeesApi } from '../../../core/api/employees.api';
import { EmployeeDto } from '../../../core/models';
import { ToastService } from '../../../core/services/toast.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { extractApiError, getFieldError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-employee-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      [isOpen]="isOpen()"
      [title]="employee() ? 'Edit employee' : 'New employee'"
      [subtitle]="employee() ? 'Update employee profile and status' : 'Employee code (e.g. EMP-1) is generated automatically'"
      size="md"
      [dirty]="form.dirty"
      (close)="closed.emit()"
    >
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4" novalidate>
        @if (formError()) {
          <div role="alert" class="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {{ formError() }}
          </div>
        }

        @if (employee(); as emp) {
          <div class="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <span class="text-xs font-medium text-slate-500">Employee code</span>
            <p class="mt-0.5 font-mono text-sm font-semibold text-slate-900">{{ emp.employeeCode }}</p>
          </div>
        }

        <div>
          <label for="emp-name" class="block text-sm font-medium text-slate-700">
            Full name <span class="text-red-500">*</span>
          </label>
          <input
            id="emp-name"
            type="text"
            formControlName="fullName"
            placeholder="e.g. Rahul Patil"
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          @if (getError('fullName'); as err) {
            <p class="mt-1 text-xs text-red-600">{{ err }}</p>
          }
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="emp-email" class="block text-sm font-medium text-slate-700">
              Email <span class="text-red-500">*</span>
            </label>
            <input
              id="emp-email"
              type="email"
              formControlName="email"
              placeholder="rahul@company.com"
              class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            @if (getError('email'); as err) {
              <p class="mt-1 text-xs text-red-600">{{ err }}</p>
            }
          </div>

          <div>
            <label for="emp-phone" class="block text-sm font-medium text-slate-700">
              Phone
            </label>
            <input
              id="emp-phone"
              type="text"
              formControlName="phone"
              placeholder="+91 9876543210"
              class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            @if (getError('phone'); as err) {
              <p class="mt-1 text-xs text-red-600">{{ err }}</p>
            }
          </div>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="emp-dept" class="block text-sm font-medium text-slate-700">
              Department <span class="text-red-500">*</span>
            </label>
            <input
              id="emp-dept"
              type="text"
              formControlName="department"
              placeholder="e.g. Engineering"
              class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            @if (getError('department'); as err) {
              <p class="mt-1 text-xs text-red-600">{{ err }}</p>
            }
          </div>

          <div>
            <label for="emp-designation" class="block text-sm font-medium text-slate-700">
              Designation <span class="text-red-500">*</span>
            </label>
            <input
              id="emp-designation"
              type="text"
              formControlName="designation"
              placeholder="e.g. Software Engineer"
              class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            @if (getError('designation'); as err) {
              <p class="mt-1 text-xs text-red-600">{{ err }}</p>
            }
          </div>
        </div>

        @if (employee()) {
          <label class="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              formControlName="isActive"
              class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Active
          </label>
        }

        <div class="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
          <button
            type="button"
            [disabled]="submitting()"
            (click)="closed.emit()"
            class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
            {{ employee() ? 'Save changes' : 'Create employee' }}
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class EmployeeFormModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;

  private readonly fb = inject(FormBuilder);
  private readonly employeesApi = inject(EmployeesApi);
  private readonly toastService = inject(ToastService);

  readonly isOpen = input(false);
  readonly employee = input<EmployeeDto | null>(null);

  readonly closed = output<void>();
  readonly saved = output<EmployeeDto>();

  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly serverErrors = signal<Record<string, string[]>>({});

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
        this.formError.set(null);
        this.serverErrors.set({});
        this.form.reset({
          fullName: emp?.fullName ?? '',
          email: emp?.email ?? '',
          phone: emp?.phone ?? '',
          department: emp?.department ?? '',
          designation: emp?.designation ?? '',
          isActive: emp?.isActive ?? true,
        });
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
    const existing = this.employee();
    this.submitting.set(true);

    const request$ = existing
      ? this.employeesApi.update(existing.id, {
          fullName: raw.fullName.trim(),
          email: raw.email.trim(),
          phone: raw.phone.trim() || null,
          department: raw.department.trim(),
          designation: raw.designation.trim(),
          isActive: raw.isActive,
        })
      : this.employeesApi.create({
          fullName: raw.fullName.trim(),
          email: raw.email.trim(),
          phone: raw.phone.trim() || null,
          department: raw.department.trim(),
          designation: raw.designation.trim(),
        });

    request$.subscribe({
      next: (saved) => {
        this.submitting.set(false);
        this.toastService.success(
          existing
            ? 'Employee updated successfully.'
            : `Employee ${saved.employeeCode} created`,
        );
        this.saved.emit(saved);
      },
      error: (err: unknown) => {
        this.submitting.set(false);
        const parsed = extractApiError(err, 'Failed to save employee.');
        this.serverErrors.set(parsed.fieldErrors);
        if (Object.keys(parsed.fieldErrors).length === 0) {
          this.formError.set(parsed.message);
        }
      },
    });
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
