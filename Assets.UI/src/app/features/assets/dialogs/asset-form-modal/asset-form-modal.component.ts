import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Loader2, LucideAngularModule } from 'lucide-angular';
import { Store } from '@ngrx/store';
import { selectIsClientScope } from '../../../../core/state/scope/scope.selectors';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { AssetFormFieldsComponent } from '../../components/asset-form-fields/asset-form-fields.component';

@Component({
  selector: 'app-asset-form-modal',
  standalone: true,
  imports: [
    LucideAngularModule,
    ModalComponent,
    ConfirmDialogComponent,
    AssetFormFieldsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './asset-form-modal.component.html',
})
export class AssetFormModalComponent {
  // #region Fields

  protected readonly Loader2 = Loader2;

  private readonly store = inject(Store);

  readonly isOpen = input(false);
  readonly defaultClientId = input<number | null>(null);

  readonly closed = output<void>();
  readonly completed = output<void>();

  private readonly isClientScope = this.store.selectSignal(selectIsClientScope);
  protected readonly modalTitle = computed(() =>
    this.defaultClientId() !== null || this.isClientScope() ? 'Add client asset' : 'Add asset',
  );

  protected readonly formFields = viewChild<AssetFormFieldsComponent>('formFields');
  protected readonly discardConfirmOpen = signal(false);

  protected readonly isBusy = computed(
    () => (this.formFields()?.submitting() ?? false) || (this.formFields()?.imageBusy() ?? false),
  );

  // #endregion

  // #region Public Methods

  protected onCloseRequested(): void {
    if (this.isBusy()) {
      return;
    }

    if (this.formFields()?.hasUnsavedChanges()) {
      this.discardConfirmOpen.set(true);
      return;
    }

    this.closed.emit();
  }

  protected onConfirmDiscard(): void {
    this.discardConfirmOpen.set(false);
    queueMicrotask(() => this.closed.emit());
  }

  protected onSubmitClicked(): void {
    this.formFields()?.submit();
  }

  protected onSaved(): void {
    this.completed.emit();
  }

  // #endregion
}
