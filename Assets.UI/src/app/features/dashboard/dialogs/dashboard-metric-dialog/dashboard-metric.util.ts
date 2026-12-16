import {
  CategoryBreakdownItemDto,
  ClientAssetSummaryDto,
  DashboardSummaryDto,
} from '../../../../core/models';
import { DashboardMetricKind, DashboardMetricSummaryRow } from './dashboard-metric.model';

export function getMetricCardValue(
  summary: DashboardSummaryDto | null,
  kind: DashboardMetricKind | null,
): number {
  if (!summary || !kind) {
    return 0;
  }

  switch (kind) {
    case 'TOTAL_ASSETS':
      return summary.totals.totalAssets;
    case 'IN_USE':
      return summary.totals.assignedAssets;
    case 'AVAILABLE':
      return summary.totals.availableAssets;
    case 'TOTAL_COST':
      return summary.costs.totalCost;
    case 'ASSIGNED_COST':
      return summary.costs.assignedCost;
    case 'AVAILABLE_COST':
      return summary.costs.availableCost;
    case 'UNDER_REPAIR_COST':
      return summary.costs.underRepairCost;
    case 'RETIRED_COST':
      return summary.costs.retiredCost;
    case 'DAMAGED_COST':
      return summary.costs.damagedAssetsCost;
  }
}

export function buildCategorySummaryRows(
  breakdown: CategoryBreakdownItemDto[],
  kind: DashboardMetricKind,
  totalValue: number,
): DashboardMetricSummaryRow[] {
  const raw = breakdown.map((item) => ({
    key: `cat-${item.categoryId}`,
    name: item.categoryName,
    code: item.categoryCode,
    value: getCategoryMetricValue(item, kind),
  }));

  return finalizeSummaryRows(raw, totalValue);
}

export function buildClientSummaryRows(
  clients: ClientAssetSummaryDto[],
  kind: DashboardMetricKind,
  totalValue: number,
): DashboardMetricSummaryRow[] {
  const raw = clients.map((item) => ({
    key: `client-${item.clientId}`,
    name: item.clientName,
    code: item.clientCode,
    value: getClientMetricValue(item, kind),
    clientId: item.clientId,
  }));

  return finalizeSummaryRows(raw, totalValue);
}

export function getInitials(name: string | null | undefined): string {
  if (!name) {
    return '?';
  }
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getCategoryMetricValue(item: CategoryBreakdownItemDto, kind: DashboardMetricKind): number {
  switch (kind) {
    case 'TOTAL_ASSETS':
      return item.total;
    case 'IN_USE':
      return item.inUse;
    case 'AVAILABLE':
      return item.available;
    case 'TOTAL_COST':
      return item.totalCost;
    case 'ASSIGNED_COST':
      return item.assignedCost;
    case 'AVAILABLE_COST':
      return item.availableCost;
    case 'UNDER_REPAIR_COST':
      return item.underRepairCost;
    case 'RETIRED_COST':
      return item.retiredCost;
    case 'DAMAGED_COST':
      return item.damagedCost;
  }
}

function getClientMetricValue(item: ClientAssetSummaryDto, kind: DashboardMetricKind): number {
  switch (kind) {
    case 'TOTAL_ASSETS':
      return item.total;
    case 'IN_USE':
      return item.inUse;
    case 'AVAILABLE':
      return item.available;
    default:
      return item.total;
  }
}

function finalizeSummaryRows(
  items: { key: string; name: string; code: string | null; value: number; clientId?: number }[],
  totalValue: number,
): DashboardMetricSummaryRow[] {
  const nonZero = items
    .filter((i) => i.value > 0)
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  const zero = items
    .filter((i) => i.value <= 0)
    .sort((a, b) => a.name.localeCompare(b.name));

  const sumOfItems = nonZero.reduce((sum, item) => sum + item.value, 0);
  const diff = Math.round((totalValue - sumOfItems) * 100) / 100;

  const combined = [...nonZero];
  const otherRow =
    diff > 0
      ? [
          {
            key: 'other',
            name: 'Other',
            code: null,
            value: diff,
            isOther: true,
          },
        ]
      : [];

  const ordered = [
    ...combined.map((item) => ({ ...item, isOther: false })),
    ...otherRow,
    ...zero.map((item) => ({ ...item, isOther: false })),
  ];

  const maxValue = ordered.reduce((max, item) => (item.value > max ? item.value : max), 0);

  return ordered.map((item) => ({
    key: item.key,
    name: item.name,
    code: item.code,
    value: item.value,
    percentageLabel: formatPercent(item.value, totalValue),
    barWidthPercent: maxValue > 0 ? Math.round((item.value / maxValue) * 1000) / 10 : 0,
    isZero: item.value <= 0,
    isOther: item.isOther,
    clientId: 'clientId' in item ? item.clientId : undefined,
  }));
}

function formatPercent(value: number, total: number): string {
  if (value <= 0 || total <= 0) {
    return '0%';
  }
  const pct = (value / total) * 100;
  return `${pct.toFixed(1).replace(/\.0$/, '')}%`;
}
