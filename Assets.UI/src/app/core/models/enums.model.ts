export type AssetStatus = 'Available' | 'Assigned' | 'UnderRepair' | 'Retired';

export type AssetCondition = 'New' | 'Good' | 'Refurbished' | 'MinorDamage' | 'Damaged' | 'NotWorking';

export type AssetHistoryEventType =
  | 'Created'
  | 'Updated'
  | 'Assigned'
  | 'Collected'
  | 'DamageReported'
  | 'SentToRepair'
  | 'Repaired'
  | 'Retired'
  | 'StatusChanged';

export type AssetScope = 'Company' | 'Client';

export const ASSET_SCOPE = {
  Company: 'Company' as AssetScope,
  Client: 'Client' as AssetScope,
} as const;

export type UserRole = 'SuperAdmin' | 'Admin';

export type CategoryFieldType = 'text' | 'number' | 'boolean' | 'date' | 'select';

export const ASSET_STATUSES: readonly AssetStatus[] = [
  'Available',
  'Assigned',
  'UnderRepair',
  'Retired',
];

export const ASSET_CONDITIONS: readonly AssetCondition[] = [
  'New',
  'Good',
  'Refurbished',
  'MinorDamage',
  'Damaged',
  'NotWorking',
];

export const REPAIRED_CONDITIONS: readonly AssetCondition[] = ['New', 'Good', 'Refurbished'];
