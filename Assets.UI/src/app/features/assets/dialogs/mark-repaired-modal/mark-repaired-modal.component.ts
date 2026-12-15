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
import { AssetCondition, AssetDetailDto, REPAIRED_CONDITIONS } from '../../../../core/models';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { getFieldError } from '../../../../shared/utils/error.util';
import { AssetsActions } from '../../state/assets.actions';
import {
  selectAssetActionError,
  selectAssetActionStatus,
} from '../../state/assets.selectors';

@Component({
  selector: 'app-mark-repaired-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './mark-repaired-modal.component.html',
})
export class MarkRepairedModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;
  protected readonly repairedConditions = REPAIRED_CONDITIONS;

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
    condition: ['Good' as AssetCondition, [Validators.required]],
    notes: ['', [Validators.maxLength(1000)]],
  });

  // #endregion

  // #region Constructor

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        untracked(() => {
          this.store.dispatch(AssetsActions.resetActionStatus());
          this.form.reset({ condition: 'Good', notes: '' });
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

    const raw = this.form.getRawValue();
    this.store.dispatch(
      AssetsActions.markRepaired({
        id: this.asset().id,
        request: {
          condition: raw.condition,
          notes: raw.notes.trim() || null,
        },
      }),
    );
  }

  protected getError(field: 'condition' | 'notes'): string | null {
    const serverErr = getFieldError(this.serverErrors(), field);
    if (serverErr) {
      return serverErr;
    }
    const control = this.form.controls[field];
    if (!control.touched || control.valid) {
      return null;
    }
    return 'Invalid value.';
  }

  // #endregion
}
