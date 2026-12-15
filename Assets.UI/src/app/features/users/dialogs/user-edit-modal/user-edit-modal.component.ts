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
  selector: 'app-user-edit-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-edit-modal.component.html',
})
export class UserEditModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;

  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  readonly isOpen = input(false);
  readonly user = input<UserDto | null>(null);
  readonly closed = output<void>();
  readonly saved = output<UserDto>();

  private readonly saveStatus = this.store.selectSignal(selectUserSaveStatus);
  private readonly saveError = this.store.selectSignal(selectUserSaveError);
  private readonly lastSavedUser = this.store.selectSignal(selectLastSavedUser);

  protected readonly submitting = computed(() => this.saveStatus() === 'pending');
  protected readonly formError = computed(() => this.saveError()?.message ?? null);
  protected readonly serverErrors = computed(() => this.saveError()?.fieldErrors ?? {});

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
        untracked(() => {
          this.store.dispatch(UsersActions.resetSaveStatus());
          this.form.reset({
            fullName: u?.fullName ?? '',
            isActive: u?.isActive ?? true,
          });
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
    const target = this.user();
    if (!target) {
      return;
    }

    this.store.dispatch(UsersActions.resetSaveStatus());
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.store.dispatch(
      UsersActions.updateUser({
        id: target.id,
        request: {
          fullName: raw.fullName.trim(),
          role: target.role,
          isActive: raw.isActive,
        },
      }),
    );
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
