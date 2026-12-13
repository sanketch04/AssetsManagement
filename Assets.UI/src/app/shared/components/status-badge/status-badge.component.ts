import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AssetStatus } from '../../../core/models';

interface BadgeConfig {
  label: string;
  classes: string;
  dotClass: string;
}

const STATUS_MAP: Record<AssetStatus, BadgeConfig> = {
  Available: {
    label: 'Available',
    classes: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    dotClass: 'bg-emerald-500',
  },
  Assigned: {
    label: 'Assigned',
    classes: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    dotClass: 'bg-blue-500',
  },
  UnderRepair: {
    label: 'Under Repair',
    classes: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    dotClass: 'bg-amber-500',
  },
  Retired: {
    label: 'Retired',
    classes: 'bg-slate-100 text-slate-600 ring-slate-500/20',
    dotClass: 'bg-slate-400',
  },
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap"
      [class]="config().classes"
    >
      <span class="h-1.5 w-1.5 rounded-full" [class]="config().dotClass"></span>
      {{ config().label }}
    </span>
  `,
})
export class StatusBadgeComponent {
  // #region Fields

  readonly status = input.required<AssetStatus>();

  readonly config = computed<BadgeConfig>(() => STATUS_MAP[this.status()] ?? STATUS_MAP.Available);

  // #endregion
}
