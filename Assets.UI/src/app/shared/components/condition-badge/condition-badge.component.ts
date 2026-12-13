import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AssetCondition } from '../../../core/models';

interface ConditionConfig {
  label: string;
  classes: string;
}

const CONDITION_MAP: Record<AssetCondition, ConditionConfig> = {
  New: {
    label: 'New',
    classes: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  },
  Good: {
    label: 'Good',
    classes: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  },
  MinorDamage: {
    label: 'Minor Damage',
    classes: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  },
  Damaged: {
    label: 'Damaged',
    classes: 'bg-orange-50 text-orange-700 ring-orange-600/20',
  },
  NotWorking: {
    label: 'Not Working',
    classes: 'bg-red-50 text-red-700 ring-red-600/20',
  },
};

@Component({
  selector: 'app-condition-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap"
      [class]="config().classes"
    >
      {{ config().label }}
    </span>
  `,
})
export class ConditionBadgeComponent {
  // #region Fields

  readonly condition = input.required<AssetCondition>();

  readonly config = computed<ConditionConfig>(
    () => CONDITION_MAP[this.condition()] ?? CONDITION_MAP.Good,
  );

  // #endregion
}
