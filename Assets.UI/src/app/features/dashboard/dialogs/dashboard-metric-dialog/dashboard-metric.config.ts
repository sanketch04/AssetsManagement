import {
  DashboardMetricAccent,
  DashboardMetricAccentTheme,
  DashboardMetricKind,
  DashboardMetricMeta,
} from './dashboard-metric.model';

export const DASHBOARD_METRIC_META: Record<DashboardMetricKind, DashboardMetricMeta> = {
  TOTAL_ASSETS: {
    title: 'Total assets',
    clientTitle: 'Client assets',
    isCost: false,
    accent: 'indigo',
    assetFilter: {},
  },
  IN_USE: {
    title: 'In use',
    isCost: false,
    accent: 'blue',
    assetFilter: { isAssigned: true },
    routeIsAssigned: 'true',
  },
  AVAILABLE: {
    title: 'Available',
    isCost: false,
    accent: 'emerald',
    assetFilter: { status: 'Available' },
    routeStatus: 'Available',
  },
  TOTAL_COST: {
    title: 'Total cost',
    isCost: true,
    accent: 'indigo',
    assetFilter: {},
  },
  ASSIGNED_COST: {
    title: 'Assigned cost',
    isCost: true,
    accent: 'blue',
    assetFilter: { isAssigned: true },
    routeIsAssigned: 'true',
  },
  AVAILABLE_COST: {
    title: 'Available cost',
    isCost: true,
    accent: 'emerald',
    assetFilter: { status: 'Available' },
    routeStatus: 'Available',
  },
  UNDER_REPAIR_COST: {
    title: 'Under repair cost',
    isCost: true,
    accent: 'amber',
    assetFilter: { status: 'UnderRepair' },
    routeStatus: 'UnderRepair',
  },
  RETIRED_COST: {
    title: 'Retired cost',
    isCost: true,
    accent: 'slate',
    assetFilter: { status: 'Retired' },
    routeStatus: 'Retired',
  },
  DAMAGED_COST: {
    title: 'Damaged assets cost',
    isCost: true,
    accent: 'orange',
    assetFilter: { isDamaged: true },
    routeCondition: 'Damaged',
  },
};

export const DASHBOARD_METRIC_ACCENT_THEMES: Record<
  DashboardMetricAccent,
  DashboardMetricAccentTheme
> = {
  indigo: {
    headerBg: 'bg-indigo-50/75',
    headerBorder: 'border-indigo-200/80',
    iconBg: 'bg-indigo-100/90',
    iconText: 'text-indigo-700',
    valueText: 'text-indigo-950',
    barFill: 'bg-indigo-500',
    closeFocus: 'focus:ring-indigo-500',
  },
  blue: {
    headerBg: 'bg-blue-50/75',
    headerBorder: 'border-blue-200/80',
    iconBg: 'bg-blue-100/90',
    iconText: 'text-blue-700',
    valueText: 'text-blue-950',
    barFill: 'bg-blue-500',
    closeFocus: 'focus:ring-blue-500',
  },
  emerald: {
    headerBg: 'bg-emerald-50/75',
    headerBorder: 'border-emerald-200/80',
    iconBg: 'bg-emerald-100/90',
    iconText: 'text-emerald-700',
    valueText: 'text-emerald-950',
    barFill: 'bg-emerald-500',
    closeFocus: 'focus:ring-emerald-500',
  },
  amber: {
    headerBg: 'bg-amber-50/75',
    headerBorder: 'border-amber-200/80',
    iconBg: 'bg-amber-100/90',
    iconText: 'text-amber-700',
    valueText: 'text-amber-950',
    barFill: 'bg-amber-500',
    closeFocus: 'focus:ring-amber-500',
  },
  slate: {
    headerBg: 'bg-slate-100/85',
    headerBorder: 'border-slate-200',
    iconBg: 'bg-slate-200/80',
    iconText: 'text-slate-700',
    valueText: 'text-slate-900',
    barFill: 'bg-slate-500',
    closeFocus: 'focus:ring-slate-500',
  },
  orange: {
    headerBg: 'bg-orange-50/75',
    headerBorder: 'border-orange-200/80',
    iconBg: 'bg-orange-100/90',
    iconText: 'text-orange-700',
    valueText: 'text-orange-950',
    barFill: 'bg-orange-500',
    closeFocus: 'focus:ring-orange-500',
  },
};

export const METRIC_LIST_PAGE_SIZE = 10;
