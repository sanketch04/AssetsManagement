import { AssetFilterRequest, AssetStatus } from '../../../../core/models';

export type DashboardMetricKind =
  | 'TOTAL_ASSETS'
  | 'IN_USE'
  | 'AVAILABLE'
  | 'TOTAL_COST'
  | 'ASSIGNED_COST'
  | 'AVAILABLE_COST'
  | 'UNDER_REPAIR_COST'
  | 'RETIRED_COST'
  | 'DAMAGED_COST';

export type DashboardMetricAccent =
  | 'indigo'
  | 'blue'
  | 'emerald'
  | 'amber'
  | 'slate'
  | 'orange';

export interface DashboardMetricMeta {
  title: string;
  clientTitle?: string;
  isCost: boolean;
  accent: DashboardMetricAccent;
  assetFilter: Pick<AssetFilterRequest, 'status' | 'isAssigned' | 'isDamaged'>;
  routeStatus?: AssetStatus;
  routeIsAssigned?: string;
  routeCondition?: string;
}

export interface DashboardMetricSummaryRow {
  key: string;
  name: string;
  code: string | null;
  value: number;
  percentageLabel: string;
  barWidthPercent: number;
  isZero: boolean;
  isOther: boolean;
  clientId?: number;
}

export interface DashboardMetricAccentTheme {
  headerBg: string;
  headerBorder: string;
  iconBg: string;
  iconText: string;
  valueText: string;
  barFill: string;
  closeFocus: string;
}
