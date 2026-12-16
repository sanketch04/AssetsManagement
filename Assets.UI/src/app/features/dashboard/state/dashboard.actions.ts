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

export const DashboardActions = createActionGroup({
  source: 'Dashboard',
  events: {
    'Initialize Dashboard': props<{ scope: AssetScope }>(),
    'Initialize Dashboard Categories Loaded': props<{
      categories: CategoryDto[];
      selectedCategoryId: number | null;
    }>(),
    'Select Category': props<{ categoryId: number | null; scope: AssetScope }>(),
    'Load Summary': props<{ categoryId: number | null; scope: AssetScope }>(),
    'Load Summary Success': props<{ summary: DashboardSummaryDto }>(),
    'Load Summary Failure': props<{ error: string }>(),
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
  },
});
