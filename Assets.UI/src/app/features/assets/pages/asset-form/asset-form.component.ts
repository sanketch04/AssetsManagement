import { ChangeDetectionStrategy, Component, computed, inject, input, viewChild } from '@angular/core';
import { Store } from '@ngrx/store';
import { HasUnsavedChanges } from '../../../../core/guards/unsaved-changes.guard';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { AssetFormFieldsComponent } from '../../components/asset-form-fields/asset-form-fields.component';
import { selectLoadedAsset } from '../../state/assets.selectors';

@Component({
  selector: 'app-asset-form',
  standalone: true,
  imports: [PageHeaderComponent, AssetFormFieldsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './asset-form.component.html',
})
export class AssetFormComponent implements HasUnsavedChanges {
  // #region Fields

  private readonly store = inject(Store);

  readonly id = input<string | undefined>(undefined);
  private readonly formFields = viewChild<AssetFormFieldsComponent>('formFields');

  protected readonly loadedAsset = this.store.selectSignal(selectLoadedAsset);

  protected readonly assetId = computed(() => {
    const raw = this.id();
    const num = raw ? Number(raw) : NaN;
    return Number.isFinite(num) && num > 0 ? num : null;
  });

  protected readonly isEditMode = computed(() => this.assetId() !== null);

  // #endregion

  // #region Public Methods

  hasUnsavedChanges(): boolean {
    return this.formFields()?.hasUnsavedChanges() ?? false;
  }

  // #endregion
}
