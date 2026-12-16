import { AssetHistoryDto } from './asset.model';
import { AssetCondition } from './enums.model';

export interface DashboardTotalsDto {
  totalAssets: number;
  availableAssets: number;
  assignedAssets: number;
  underRepairAssets: number;
  retiredAssets: number;
  damagedAssets: number;
  totalEmployees: number;
  employeesHoldingAssets: number;
}

export interface DashboardCostDto {
  totalCost: number;
  assignedCost: number;
  availableCost: number;
  underRepairCost: number;
  retiredCost: number;
  damagedAssetsCost: number;
}

export interface CategoryBreakdownItemDto {
  categoryId: number;
  categoryName: string;
  categoryCode: string;
  total: number;
  available: number;
  inUse: number;
  underRepair: number;
  retired: number;
  totalCost: number;
  assignedCost: number;
  availableCost: number;
  underRepairCost: number;
  retiredCost: number;
  damagedCost: number;
}

export interface ChartSliceDto {
  label: string;
  count: number;
}

export interface DepartmentUsageDto {
  department: string;
  assetsInUseCount: number;
}

export interface RecentAssignmentSummaryDto {
  assignmentId: number;
  assetId: number;
  assetTag: string;
  assetName: string;
  employeeName: string;
  department: string;
  assignedOn: string;
}

export interface RecentDamagedReturnDto {
  assignmentId: number;
  assetId: number;
  assetTag: string;
  assetName: string;
  employeeName: string;
  returnedOn: string;
  conditionAtReturn: AssetCondition;
  damageNotes: string | null;
}

export interface WarrantyExpiringAssetDto {
  assetId: number;
  assetTag: string;
  name: string;
  categoryName: string;
  warrantyExpiryDate: string;
  daysRemaining: number;
}

export interface DashboardSummaryDto {
  totals: DashboardTotalsDto;
  costs: DashboardCostDto;
  categoryBreakdown: CategoryBreakdownItemDto[];
  assetsByStatus: ChartSliceDto[];
  assetsByCategory: ChartSliceDto[];
  warrantyExpiringIn30DaysCount: number;
  warrantyExpiringSoon: WarrantyExpiringAssetDto[];
  warrantyExpiredCount: number;
  topDepartments: DepartmentUsageDto[];
  recentlyAssigned: RecentAssignmentSummaryDto[];
  recentlyCollectedWithDamage: RecentDamagedReturnDto[];
  recentActivity: AssetHistoryDto[];
  totalClients: number;
  assetsByClient: ClientAssetSummaryDto[];
}

export interface ClientAssetSummaryDto {
  clientId: number;
  clientName: string;
  clientCode: string;
  total: number;
  inUse: number;
  available: number;
  underRepair: number;
  retired: number;
}
