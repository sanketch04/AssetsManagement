import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AssetCondition } from '../../../core/models';
import { CONDITION_MAP, ConditionConfig } from './condition-badge.config';

@Component({
  selector: 'app-condition-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './condition-badge.component.html',
})
export class ConditionBadgeComponent {
  // #region Fields

  readonly condition = input.required<AssetCondition>();

  readonly config = computed<ConditionConfig>(
    () => CONDITION_MAP[this.condition()] ?? CONDITION_MAP.Good,
  );

  // #endregion
}
