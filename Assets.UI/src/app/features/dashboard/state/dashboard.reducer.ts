// NgRx feature state and reducer for dashboard categories, summary data, and KPI popup details.

import { createFeature, createReducer, on } from '@ngrx/store';
import { AssetListDto, CategoryDto, DashboardSummaryDto, PagedResult } from '../../../core/models';
import { ScopeActions } from '../../../core/state/scope/scope.actions';
import { DashboardEmployeeHoldingItem } from '../dialogs/dashboard-details-dialog/dashboard-details.model';
import { DashboardActions } from './dashboard.actions';

export interface DashboardState {
  categories: CategoryDto[];
  selectedCategoryId: number | null;
  summary: DashboardSummaryDto | null;
  loading: boolean;
  error: string | null;
  detailsAssets: PagedResult<AssetListDto> | null;
  detailsEmployees: DashboardEmployeeHoldingItem[] | null;
  detailsLoading: boolean;
  detailsError: string | null;
}

const initialState: DashboardState = {
  categories: [],
  selectedCategoryId: null,
  summary: null,
  loading: true,
  error: null,
  detailsAssets: null,
  detailsEmployees: null,
  detailsLoading: false,
  detailsError: null,
};

export const dashboardFeature = createFeature({
  name: 'dashboard',
  reducer: createReducer(
    initialState,
    on(ScopeActions.setScope, (state) => ({
      ...state,
      summary: null,
      loading: true,
      error: null,
      detailsAssets: null,
      detailsEmployees: null,
      detailsLoading: false,
      detailsError: null,
    })),
    on(DashboardActions.initializeDashboard, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(
      DashboardActions.initializeDashboardCategoriesLoaded,
      (state, { categories, selectedCategoryId }) => ({
        ...state,
        categories,
        selectedCategoryId,
      }),
    ),
    on(DashboardActions.selectCategory, (state, { categoryId }) => ({
      ...state,
      selectedCategoryId: categoryId,
      loading: true,
      error: null,
    })),
    on(DashboardActions.loadSummary, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(DashboardActions.loadSummarySuccess, (state, { summary }) => ({
      ...state,
      summary,
      loading: false,
    })),
    on(DashboardActions.loadSummaryFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),
    on(DashboardActions.loadDetails, (state) => ({
      ...state,
      detailsAssets: null,
      detailsEmployees: null,
      detailsLoading: true,
      detailsError: null,
    })),
    on(DashboardActions.loadDetailsAssetsSuccess, (state, { assets }) => ({
      ...state,
      detailsAssets: assets,
      detailsEmployees: null,
      detailsLoading: false,
    })),
    on(DashboardActions.loadDetailsEmployeesSuccess, (state, { employees }) => ({
      ...state,
      detailsAssets: null,
      detailsEmployees: employees,
      detailsLoading: false,
    })),
    on(DashboardActions.loadDetailsFailure, (state, { error }) => ({
      ...state,
      detailsLoading: false,
      detailsError: error,
    })),
    on(DashboardActions.clearDetails, (state) => ({
      ...state,
      detailsAssets: null,
      detailsEmployees: null,
      detailsLoading: false,
      detailsError: null,
    })),
  ),
});
