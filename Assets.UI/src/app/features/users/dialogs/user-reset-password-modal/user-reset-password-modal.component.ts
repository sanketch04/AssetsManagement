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
import { Eye, EyeOff, Loader2, LucideAngularModule } from 'lucide-angular';
import { UserDto } from '../../../../core/models';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { getFieldError } from '../../../../shared/utils/error.util';
import { UsersActions } from '../../state/users.actions';
import {
  selectUserPasswordError,
  selectUserPasswordStatus,
} from '../../state/users.selectors';

@Component({
  selector: 'app-user-reset-password-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-reset-password-modal.component.html',
})
export class UserResetPasswordModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;
  protected readonly Eye = Eye;
  protected readonly EyeOff = EyeOff;

  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  readonly isOpen = input(false);
  readonly user = input<UserDto | null>(null);
  readonly closed = output<void>();
  readonly completed = output<void>();

  private readonly passwordStatus = this.store.selectSignal(selectUserPasswordStatus);
  private readonly passwordError = this.store.selectSignal(selectUserPasswordError);

  protected readonly showPassword = signal(false);
  protected readonly submitting = computed(() => this.passwordStatus() === 'pending');
  protected readonly formError = computed(() => this.passwordError()?.message ?? null);
  protected readonly serverErrors = computed(() => this.passwordError()?.fieldErrors ?? {});

  protected readonly form = this.fb.nonNullable.group({
    newPassword: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(100)]],
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        untracked(() => {
          this.store.dispatch(UsersActions.resetPasswordStatus());
          this.showPassword.set(false);
          this.form.reset({ newPassword: '' });
          this.form.markAsPristine();
        });
      }
    });

    effect(() => {
      if (this.passwordStatus() === 'succeeded' && untracked(() => this.isOpen())) {
        untracked(() => {
          this.store.dispatch(UsersActions.resetPasswordStatus());
          this.completed.emit();
        });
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

    this.store.dispatch(UsersActions.resetPasswordStatus());
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.store.dispatch(
      UsersActions.resetPassword({
        id: target.id,
        request: { newPassword: this.form.controls.newPassword.value },
      }),
    );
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
