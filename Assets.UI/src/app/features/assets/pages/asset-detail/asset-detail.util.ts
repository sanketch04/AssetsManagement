import { CategoryFieldDefinitionDto } from '../../../../core/models';
import { parseUtc } from '../../../../shared/utils/date.util';

export interface SpecEntry {
  key: string;
  label: string;
  value: string;
}

export interface WarrantyStatusBadge {
  label: string;
  classes: string;
}

export function buildSpecEntries(
  specs: Record<string, string | number | boolean | null> | null | undefined,
  fields: readonly CategoryFieldDefinitionDto[],
): SpecEntry[] {
  const safeSpecs = specs ?? {};
  const labelMap = new Map<string, string>(
    fields.map((f) => [f.key.toLowerCase(), f.label]),
  );

  return Object.entries(safeSpecs).map(([key, rawVal]) => ({
    key,
    label: labelMap.get(key.toLowerCase()) ?? key,
    value:
      typeof rawVal === 'boolean'
        ? rawVal
          ? 'Yes'
          : 'No'
        : rawVal === null || rawVal === undefined || rawVal === ''
          ? '—'
          : String(rawVal),
  }));
}

export function computeWarrantyStatus(
  rawExpiry: string | null | undefined,
): WarrantyStatusBadge | null {
  if (!rawExpiry) {
    return null;
  }
  const expiry = parseUtc(rawExpiry);
  if (!expiry) {
    return null;
  }

  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const expiryMidnight = new Date(expiry.getFullYear(), expiry.getMonth(), expiry.getDate());
  const diffDays = Math.round(
    (expiryMidnight.getTime() - todayMidnight.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays < 0) {
    return { label: 'Expired', classes: 'bg-red-50 text-red-700' };
  }
  if (diffDays <= 30) {
    return {
      label: diffDays === 0 ? 'Expires today' : `Expires in ${diffDays}d`,
      classes: 'bg-amber-50 text-amber-800',
    };
  }
  return { label: `${diffDays}d left`, classes: 'bg-emerald-50 text-emerald-700' };
}
