// NgRx actions for initializing dashboard categories, loading summary data, and loading KPI details.

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  AssetListDto,
  AssetScope,
  CategoryDto,
  DashboardSummaryDto,
  PagedResult,
} from '../../../core/models';
import {
  DashboardDetailsKind,
  DashboardEmployeeHoldingItem,
} from '../dialogs/dashboard-details-dialog/dashboard-details.model';
import { DashboardMetricKind } from '../dialogs/dashboard-metric-dialog/dashboard-metric.model';

export const DashboardActions = createActionGroup({
  source: 'Dashboard',
  events: {
    'Initialize Dashboard': props<{ scope: AssetScope }>(),
    'Initialize Dashboard Categories Loaded': props<{
      categories: CategoryDto[];
      selectedCategoryId: number | null;
    }>(),
    'Select Category': props<{ categoryId: number | null; scope: AssetScope }>(),
    'Load Summary': props<{
      categoryId: number | null;
      scope: AssetScope;
      forceRefresh?: boolean;
    }>(),
    'Load Summary Success': props<{
      key: string;
      summary: DashboardSummaryDto;
      loadedAt: number;
    }>(),
    'Load Summary Failure': props<{ key: string; error: string }>(),
    'Prefetch Summary': props<{ scope: AssetScope }>(),
    'Prefetch Summary Success': props<{
      key: string;
      summary: DashboardSummaryDto;
      loadedAt: number;
    }>(),
    'Load Details': props<{
      kind: DashboardDetailsKind;
      scope: AssetScope;
      categoryId: number | null;
      page?: number;
      pageSize?: number;
    }>(),
    'Load Details Assets Success': props<{ assets: PagedResult<AssetListDto> }>(),
    'Load Details Employees Success': props<{ employees: DashboardEmployeeHoldingItem[] }>(),
    'Load Details Failure': props<{ error: string }>(),
    'Clear Details': emptyProps(),
    'Load Metric Assets': props<{
      kind: DashboardMetricKind;
      scope: AssetScope;
      categoryId: number;
    }>(),
    'Load Metric Assets Success': props<{ assets: PagedResult<AssetListDto> }>(),
    'Load Metric Assets Failure': props<{ error: string }>(),
    'Clear Metric Assets': emptyProps(),
  },
});
