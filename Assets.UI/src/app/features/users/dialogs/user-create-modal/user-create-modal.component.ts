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
  selectLastSavedUser,
  selectUserSaveError,
  selectUserSaveStatus,
} from '../../state/users.selectors';

@Component({
  selector: 'app-user-create-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-create-modal.component.html',
})
export class UserCreateModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;
  protected readonly Eye = Eye;
  protected readonly EyeOff = EyeOff;

  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  readonly isOpen = input(false);
  readonly closed = output<void>();
  readonly saved = output<UserDto>();

  private readonly saveStatus = this.store.selectSignal(selectUserSaveStatus);
  private readonly saveError = this.store.selectSignal(selectUserSaveError);
  private readonly lastSavedUser = this.store.selectSignal(selectLastSavedUser);

  protected readonly showPassword = signal(false);
  protected readonly submitting = computed(() => this.saveStatus() === 'pending');
  protected readonly formError = computed(() => this.saveError()?.message ?? null);
  protected readonly serverErrors = computed(() => this.saveError()?.fieldErrors ?? {});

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
        untracked(() => {
          this.store.dispatch(UsersActions.resetSaveStatus());
          this.showPassword.set(false);
          this.form.reset({ fullName: '', email: '', password: '' });
          this.form.markAsPristine();
        });
      }
    });

    effect(() => {
      const saved = this.lastSavedUser();
      if (this.saveStatus() === 'succeeded' && saved && untracked(() => this.isOpen())) {
        untracked(() => {
          this.store.dispatch(UsersActions.resetSaveStatus());
          this.saved.emit(saved);
        });
      }
    });
  }

  // #endregion

  // #region Public Methods

  protected onSubmit(): void {
    this.store.dispatch(UsersActions.resetSaveStatus());

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.store.dispatch(
      UsersActions.createUser({
        request: {
          fullName: raw.fullName.trim(),
          email: raw.email.trim(),
          password: raw.password,
          role: 'Admin',
        },
      }),
    );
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
