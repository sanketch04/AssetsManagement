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
import { Eye, EyeOff, Loader2, LucideAngularModule } from 'lucide-angular';
import { UsersApi } from '../../../core/api/users.api';
import { UserDto } from '../../../core/models';
import { ToastService } from '../../../core/services/toast.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { extractApiError, getFieldError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-user-create-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      [isOpen]="isOpen()"
      title="New Admin user"
      subtitle="Create a system administrator account"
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
          <label for="user-create-name" class="block text-sm font-medium text-slate-700">
            Full name <span class="text-red-500">*</span>
          </label>
          <input
            id="user-create-name"
            type="text"
            formControlName="fullName"
            placeholder="e.g. Priya Sharma"
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          @if (getError('fullName'); as err) {
            <p class="mt-1 text-xs text-red-600">{{ err }}</p>
          }
        </div>

        <div>
          <label for="user-create-email" class="block text-sm font-medium text-slate-700">
            Email <span class="text-red-500">*</span>
          </label>
          <input
            id="user-create-email"
            type="email"
            formControlName="email"
            placeholder="priya@company.com"
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          @if (getError('email'); as err) {
            <p class="mt-1 text-xs text-red-600">{{ err }}</p>
          }
        </div>

        <div>
          <label for="user-create-password" class="block text-sm font-medium text-slate-700">
            Password <span class="text-red-500">*</span>
          </label>
          <div class="relative mt-1.5">
            <input
              id="user-create-password"
              [type]="showPassword() ? 'text' : 'password'"
              formControlName="password"
              placeholder="Minimum 8 characters"
              class="w-full rounded-lg border border-slate-300 py-2 pr-10 pl-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="button"
              (click)="showPassword.set(!showPassword())"
              [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
              class="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
            >
              <lucide-icon [img]="showPassword() ? EyeOff : Eye" class="h-4 w-4" />
            </button>
          </div>
          <p class="mt-1 text-xs text-slate-500">Use at least 8 characters with letters and numbers.</p>
          @if (getError('password'); as err) {
            <p class="mt-1 text-xs text-red-600">{{ err }}</p>
          }
        </div>

        <div class="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
          Role: <span class="font-semibold text-slate-900">Admin</span> (SuperAdmin accounts cannot be created here)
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
            Create user
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class UserCreateModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;
  protected readonly Eye = Eye;
  protected readonly EyeOff = EyeOff;

  private readonly fb = inject(FormBuilder);
  private readonly usersApi = inject(UsersApi);
  private readonly toastService = inject(ToastService);

  readonly isOpen = input(false);
  readonly closed = output<void>();
  readonly saved = output<UserDto>();

  protected readonly showPassword = signal(false);
  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly serverErrors = signal<Record<string, string[]>>({});

  protected readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(100)]],
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.formError.set(null);
        this.serverErrors.set({});
        this.showPassword.set(false);
        this.form.reset({ fullName: '', email: '', password: '' });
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
    this.usersApi
      .create({
        fullName: raw.fullName.trim(),
        email: raw.email.trim(),
        password: raw.password,
        role: 'Admin',
      })
      .subscribe({
        next: (created) => {
          this.submitting.set(false);
          this.toastService.success('Admin user created.');
          this.saved.emit(created);
        },
        error: (err: unknown) => {
          this.submitting.set(false);
          const parsed = extractApiError(err, 'Failed to create user.');
          this.serverErrors.set(parsed.fieldErrors);
          this.formError.set(parsed.message);
        },
      });
  }

  protected getError(field: 'fullName' | 'email' | 'password'): string | null {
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
      return field === 'password'
        ? 'Password must be at least 8 characters.'
        : 'Must be at least 2 characters.';
    }
    return 'Invalid value.';
  }

  // #endregion
}

@Component({
  selector: 'app-user-edit-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      [isOpen]="isOpen()"
      title="Edit user"
      [subtitle]="user()?.email ?? null"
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
          <label for="user-edit-name" class="block text-sm font-medium text-slate-700">
            Full name <span class="text-red-500">*</span>
          </label>
          <input
            id="user-edit-name"
            type="text"
            formControlName="fullName"
            class="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          @if (getNameError(); as err) {
            <p class="mt-1 text-xs text-red-600">{{ err }}</p>
          }
        </div>

        <label class="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            formControlName="isActive"
            class="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Active account
        </label>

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
            Save changes
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class UserEditModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;

  private readonly fb = inject(FormBuilder);
  private readonly usersApi = inject(UsersApi);
  private readonly toastService = inject(ToastService);

  readonly isOpen = input(false);
  readonly user = input<UserDto | null>(null);
  readonly closed = output<void>();
  readonly saved = output<UserDto>();

  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly serverErrors = signal<Record<string, string[]>>({});

  protected readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    isActive: [true],
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        const u = this.user();
        this.formError.set(null);
        this.serverErrors.set({});
        this.form.reset({
          fullName: u?.fullName ?? '',
          isActive: u?.isActive ?? true,
        });
        this.form.markAsPristine();
      }
    });
  }

  // #endregion

  // #region Public Methods

  protected onSubmit(): void {
    const target = this.user();
    if (!target) {
      return;
    }

    this.formError.set(null);
    this.serverErrors.set({});
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.submitting.set(true);
    this.usersApi
      .update(target.id, {
        fullName: raw.fullName.trim(),
        role: target.role,
        isActive: raw.isActive,
      })
      .subscribe({
        next: (updated) => {
          this.submitting.set(false);
          this.toastService.success('User updated.');
          this.saved.emit(updated);
        },
        error: (err: unknown) => {
          this.submitting.set(false);
          const parsed = extractApiError(err, 'Failed to update user.');
          this.serverErrors.set(parsed.fieldErrors);
          this.formError.set(parsed.message);
        },
      });
  }

  protected getNameError(): string | null {
    const serverErr = getFieldError(this.serverErrors(), 'fullName');
    if (serverErr) {
      return serverErr;
    }
    const control = this.form.controls.fullName;
    if (!control.touched || control.valid) {
      return null;
    }
    return control.hasError('required') ? 'Full name is required.' : 'Must be at least 2 characters.';
  }

  // #endregion
}

@Component({
  selector: 'app-user-reset-password-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal
      [isOpen]="isOpen()"
      title="Reset password"
      [subtitle]="user() ? user()!.fullName + ' (' + user()!.email + ')' : null"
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
          <label for="reset-new-password" class="block text-sm font-medium text-slate-700">
            New password <span class="text-red-500">*</span>
          </label>
          <div class="relative mt-1.5">
            <input
              id="reset-new-password"
              [type]="showPassword() ? 'text' : 'password'"
              formControlName="newPassword"
              placeholder="Minimum 8 characters"
              class="w-full rounded-lg border border-slate-300 py-2 pr-10 pl-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="button"
              (click)="showPassword.set(!showPassword())"
              [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
              class="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
            >
              <lucide-icon [img]="showPassword() ? EyeOff : Eye" class="h-4 w-4" />
            </button>
          </div>
          <p class="mt-1 text-xs text-slate-500">Use at least 8 characters.</p>
          @if (getPasswordError(); as err) {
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
            Reset password
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class UserResetPasswordModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;
  protected readonly Eye = Eye;
  protected readonly EyeOff = EyeOff;

  private readonly fb = inject(FormBuilder);
  private readonly usersApi = inject(UsersApi);
  private readonly toastService = inject(ToastService);

  readonly isOpen = input(false);
  readonly user = input<UserDto | null>(null);
  readonly closed = output<void>();
  readonly completed = output<void>();

  protected readonly showPassword = signal(false);
  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly serverErrors = signal<Record<string, string[]>>({});

  protected readonly form = this.fb.nonNullable.group({
    newPassword: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(100)]],
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.formError.set(null);
        this.serverErrors.set({});
        this.showPassword.set(false);
        this.form.reset({ newPassword: '' });
        this.form.markAsPristine();
      }
    });
  }

  // #endregion

  // #region Public Methods

  protected onSubmit(): void {
    const target = this.user();
    if (!target) {
      return;
    }

    this.formError.set(null);
    this.serverErrors.set({});
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.usersApi
      .resetPassword(target.id, { newPassword: this.form.controls.newPassword.value })
      .subscribe({
        next: (message) => {
          this.submitting.set(false);
          this.toastService.success(message || 'Password reset successfully.');
          this.completed.emit();
        },
        error: (err: unknown) => {
          this.submitting.set(false);
          const parsed = extractApiError(err, 'Failed to reset password.');
          this.serverErrors.set(parsed.fieldErrors);
          this.formError.set(parsed.message);
        },
      });
  }

  protected getPasswordError(): string | null {
    const serverErr = getFieldError(this.serverErrors(), 'newPassword');
    if (serverErr) {
      return serverErr;
    }
    const control = this.form.controls.newPassword;
    if (!control.touched || control.valid) {
      return null;
    }
    if (control.hasError('required')) {
      return 'New password is required.';
    }
    return 'Password must be at least 8 characters.';
  }

  // #endregion
}
