import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CategoryDto } from '../../../../core/models';

@Component({
  selector: 'app-asset-specs-section',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './asset-specs-section.component.html',
})
export class AssetSpecsSectionComponent {
  // #region Fields

  readonly category = input.required<CategoryDto>();
  readonly specsGroup = input.required<FormGroup<Record<string, FormControl<unknown>>>>();

  // #endregion

  // #region Public Methods

  protected getSpecError(key: string, label: string): string | null {
    const control = this.specsGroup().get(key);
    if (!control || !control.touched || control.valid) {
      return null;
    }
    if (control.hasError('required')) {
      return `${label} is required.`;
    }
    return 'Invalid value.';
  }

  // #endregion
}
