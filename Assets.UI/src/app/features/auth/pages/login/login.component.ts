import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Boxes, Eye, EyeOff, Loader2, LucideAngularModule } from 'lucide-angular';
import { AuthActions } from '../../../../core/state/auth/auth.actions';
import { selectAuthError, selectAuthLoading } from '../../../../core/state/auth/auth.selectors';
import { getFieldError } from '../../../../shared/utils/error.util';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.component.html',
})
export class LoginComponent implements OnInit {
  // #region Fields

  protected readonly Boxes = Boxes;
  protected readonly Eye = Eye;
  protected readonly EyeOff = EyeOff;
  protected readonly Loader2 = Loader2;

  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  protected readonly showPassword = signal(false);
  protected readonly submitting = this.store.selectSignal(selectAuthLoading);
  private readonly apiError = this.store.selectSignal(selectAuthError);
  protected readonly formError = computed(() => this.apiError()?.message ?? null);
  protected readonly serverErrors = computed(() => this.apiError()?.fieldErrors ?? {});

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  // #endregion

  // #region Public Methods

  ngOnInit(): void {
    this.store.dispatch(AuthActions.clearError());
  }

  protected onSubmit(): void {
    this.store.dispatch(AuthActions.clearError());

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.store.dispatch(AuthActions.login({ request: this.form.getRawValue() }));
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
