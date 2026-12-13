import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Boxes, Eye, EyeOff, Loader2, LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { extractApiError, getFieldError } from '../../../shared/utils/error.util';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div class="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div class="flex flex-col items-center text-center">
          <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <lucide-icon [img]="Boxes" class="h-6 w-6" />
          </div>
          <h1 class="mt-4 text-xl font-semibold tracking-tight text-slate-900">AssetTrack</h1>
          <p class="mt-1 text-sm text-slate-500">Sign in to manage company assets and assignments</p>
        </div>

        @if (formError()) {
          <div
            role="alert"
            class="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {{ formError() }}
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="mt-6 space-y-4" novalidate>
          <div>
            <label for="login-email" class="block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              formControlName="email"
              autocomplete="email"
              placeholder="admin@company.com"
              class="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            @if (getError('email'); as err) {
              <p class="mt-1 text-xs text-red-600">{{ err }}</p>
            }
          </div>

          <div>
            <label for="login-password" class="block text-sm font-medium text-slate-700">
              Password
            </label>
            <div class="relative mt-1.5">
              <input
                id="login-password"
                [type]="showPassword() ? 'text' : 'password'"
                formControlName="password"
                autocomplete="current-password"
                placeholder="Enter your password"
                class="w-full rounded-lg border border-slate-300 bg-white py-2 pr-10 pl-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              <button
                type="button"
                (click)="showPassword.set(!showPassword())"
                [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
                class="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                <lucide-icon [img]="showPassword() ? EyeOff : Eye" class="h-4 w-4" />
              </button>
            </div>
            @if (getError('password'); as err) {
              <p class="mt-1 text-xs text-red-600">{{ err }}</p>
            }
          </div>

          <button
            type="submit"
            [disabled]="submitting()"
            class="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            @if (submitting()) {
              <lucide-icon [img]="Loader2" class="h-4 w-4 animate-spin" />
              Signing in...
            } @else {
              Sign in
            }
          </button>
        </form>
      </div>
    </div>
  `,
})
export class LoginComponent {
  // #region Fields

  protected readonly Boxes = Boxes;
  protected readonly Eye = Eye;
  protected readonly EyeOff = EyeOff;
  protected readonly Loader2 = Loader2;

  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);
  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly serverErrors = signal<Record<string, string[]>>({});

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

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
    this.authService.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.submitting.set(false);
        this.toastService.success('Signed in successfully');
        void this.router.navigate(['/dashboard']);
      },
      error: (err: unknown) => {
        this.submitting.set(false);
        const parsed = extractApiError(err, 'Invalid email or password.');
        this.formError.set(parsed.message);
        this.serverErrors.set(parsed.fieldErrors);
      },
    });
  }

  protected getError(field: 'email' | 'password'): string | null {
    const serverErr = getFieldError(this.serverErrors(), field);
    if (serverErr) {
      return serverErr;
    }

    const control = this.form.controls[field];
    if (!control.touched || control.valid) {
      return null;
    }
    if (control.hasError('required')) {
      return field === 'email' ? 'Email is required.' : 'Password is required.';
    }
    if (control.hasError('email')) {
      return 'Enter a valid email address.';
    }
    return null;
  }

  // #endregion
}
