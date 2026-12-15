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
import { AlertTriangle, Loader2, LucideAngularModule } from 'lucide-angular';
import { AssetDetailDto } from '../../../../core/models';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { getFieldError } from '../../../../shared/utils/error.util';
import { AssetsActions } from '../../state/assets.actions';
import {
  selectAssetActionError,
  selectAssetActionStatus,
} from '../../state/assets.selectors';

@Component({
  selector: 'app-retire-asset-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './retire-asset-modal.component.html',
})
export class RetireAssetModalComponent {
  // #region Fields

  protected readonly AlertTriangle = AlertTriangle;
  protected readonly Loader2 = Loader2;

  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);

  readonly isOpen = input(false);
  readonly asset = input.required<AssetDetailDto>();

  readonly closed = output<void>();
  readonly completed = output<void>();

  private readonly actionStatus = this.store.selectSignal(selectAssetActionStatus);
  private readonly actionError = this.store.selectSignal(selectAssetActionError);

  protected readonly submitting = computed(() => this.actionStatus() === 'pending');
  protected readonly formError = computed(() => this.actionError()?.message ?? null);
  protected readonly serverErrors = computed(() => this.actionError()?.fieldErrors ?? {});

  protected readonly form = this.fb.nonNullable.group({
    reason: ['', [Validators.required, Validators.maxLength(500)]],
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        untracked(() => {
          this.store.dispatch(AssetsActions.resetActionStatus());
          this.form.reset({ reason: '' });
          this.form.markAsPristine();
        });
      }
    });

    effect(() => {
      if (this.actionStatus() === 'succeeded' && untracked(() => this.isOpen())) {
        untracked(() => {
          this.store.dispatch(AssetsActions.resetActionStatus());
          this.completed.emit();
        });
      }
    });
  }

  // #endregion

  // #region Public Methods

  protected onSubmit(): void {
    this.store.dispatch(AssetsActions.resetActionStatus());

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.store.dispatch(
      AssetsActions.retireAsset({
        id: this.asset().id,
        request: { reason: this.form.controls.reason.value.trim() },
      }),
    );
  }

  protected getError(): string | null {
    const serverErr = getFieldError(this.serverErrors(), 'reason');
    if (serverErr) {
      return serverErr;
    }
    const control = this.form.controls.reason;
    if (!control.touched || control.valid) {
      return null;
    }
    if (control.hasError('required')) {
      return 'Reason is required.';
    }
    return 'Reason is too long.';
  }

  // #endregion
}
