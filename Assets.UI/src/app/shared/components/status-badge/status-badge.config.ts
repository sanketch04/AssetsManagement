import { AssetStatus } from '../../../core/models';

export interface BadgeConfig {
  label: string;
  classes: string;
  dotClass: string;
}

export const STATUS_MAP: Record<AssetStatus, BadgeConfig> = {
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
