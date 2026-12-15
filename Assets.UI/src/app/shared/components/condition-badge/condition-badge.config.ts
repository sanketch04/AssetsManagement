import { AssetCondition } from '../../../core/models';

export interface ConditionConfig {
  label: string;
  classes: string;
}

export const CONDITION_MAP: Record<AssetCondition, ConditionConfig> = {
  New: {
    label: 'New',
    classes: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  },
  Good: {
    label: 'Good',
    classes: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  },
  Refurbished: {
    label: 'Refurbished',
    classes: 'bg-teal-50 text-teal-700 ring-teal-600/20',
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
