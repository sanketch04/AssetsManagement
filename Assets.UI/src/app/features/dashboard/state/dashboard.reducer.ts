// NgRx feature state and reducer for dashboard categories, summary cache (SWR), and KPI popup details.

import { createFeature, createReducer, on } from '@ngrx/store';
import {
  AssetListDto,
  AssetScope,
  CategoryDto,
  DashboardSummaryDto,
  PagedResult,
} from '../../../core/models';
import { AuthActions } from '../../../core/state/auth/auth.actions';
import { ReferenceActions } from '../../../core/state/reference/reference.actions';
import { ScopeActions } from '../../../core/state/scope/scope.actions';
import { CachedEntry } from '../../../shared/utils/query-cache.util';
import { AssetsActions } from '../../assets/state/assets.actions';
import { AssignmentsActions } from '../../assignments/state/assignments.actions';
import { CategoriesActions } from '../../categories/state/categories.actions';
import { ClientsActions } from '../../clients/state/clients.actions';
import { EmployeesActions } from '../../employees/state/employees.actions';
import { DashboardEmployeeHoldingItem } from '../dialogs/dashboard-details-dialog/dashboard-details.model';
import { DashboardActions } from './dashboard.actions';

export function buildDashboardSummaryKey(scope: AssetScope, categoryId: number | null): string {
  return `${scope}:${categoryId ?? 'all'}`;
}

export interface DashboardState {
  categories: CategoryDto[];
  hasInitializedCategory: boolean;
  selectedCategoryId: number | null;
  summary: DashboardSummaryDto | null;
  activeSummaryKey: string | null;
  summaryCache: Record<string, CachedEntry<DashboardSummaryDto>>;
  loading: boolean;
  error: string | null;
  detailsAssets: PagedResult<AssetListDto> | null;
  detailsEmployees: DashboardEmployeeHoldingItem[] | null;
  detailsLoading: boolean;
  detailsError: string | null;
  metricAssets: PagedResult<AssetListDto> | null;
  metricLoading: boolean;
  metricError: string | null;
}

const initialState: DashboardState = {
  categories: [],
  hasInitializedCategory: false,
  selectedCategoryId: null,
  summary: null,
  activeSummaryKey: null,
  summaryCache: {},
  loading: true,
  error: null,
  detailsAssets: null,
  detailsEmployees: null,
  detailsLoading: false,
  detailsError: null,
  metricAssets: null,
  metricLoading: false,
  metricError: null,
};

function clearCache(state: DashboardState): DashboardState {
  return {
    ...state,
    summaryCache: {},
  };
}

export const dashboardFeature = createFeature({
  name: 'dashboard',
  reducer: createReducer(
    initialState,
    on(AuthActions.logout, () => initialState),
    on(ScopeActions.setScope, (state, { scope }) => {
      const key = buildDashboardSummaryKey(scope, state.selectedCategoryId);
      const cached = state.summaryCache[key];
      return {
        ...state,
        activeSummaryKey: key,
        summary: cached ? cached.data : null,
        loading: !cached,
        error: null,
        detailsAssets: null,
        detailsEmployees: null,
        detailsLoading: false,
        detailsError: null,
        metricAssets: null,
        metricLoading: false,
        metricError: null,
      };
    }),
    on(DashboardActions.initializeDashboard, (state, { scope }) => {
      const key = state.hasInitializedCategory
        ? buildDashboardSummaryKey(scope, state.selectedCategoryId)
        : state.activeSummaryKey;
      const cached = key ? state.summaryCache[key] : undefined;
      return {
        ...state,
        summary: cached ? cached.data : null,
        loading: !cached,
        error: null,
      };
    }),
    on(
      DashboardActions.initializeDashboardCategoriesLoaded,
      (state, { categories, selectedCategoryId }) => ({
        ...state,
        categories,
        hasInitializedCategory: true,
        selectedCategoryId,
      }),
    ),
    on(ReferenceActions.loadCategoriesSuccess, (state, { categories }) => ({
      ...state,
      categories,
    })),
    on(DashboardActions.selectCategory, (state, { categoryId, scope }) => {
      const key = buildDashboardSummaryKey(scope, categoryId);
      const cached = state.summaryCache[key];
      return {
        ...state,
        selectedCategoryId: categoryId,
        activeSummaryKey: key,
        summary: cached ? cached.data : null,
        loading: !cached,
        error: null,
      };
    }),
    on(DashboardActions.loadSummary, (state, { categoryId, scope, forceRefresh }) => {
      const key = buildDashboardSummaryKey(scope, categoryId);
      const cached = !forceRefresh ? state.summaryCache[key] : undefined;
      return {
        ...state,
        activeSummaryKey: key,
        summary: cached ? cached.data : forceRefresh ? state.summary : null,
        loading: !cached,
        error: null,
      };
    }),
    on(DashboardActions.loadSummarySuccess, (state, { key, summary, loadedAt }) => ({
      ...state,
      summaryCache: {
        ...state.summaryCache,
        [key]: { data: summary, loadedAt },
      },
      ...(state.activeSummaryKey === key
        ? { summary, loading: false, error: null }
        : {}),
    })),
    on(DashboardActions.loadSummaryFailure, (state, { key, error }) => {
      if (state.activeSummaryKey !== key) {
        return state;
      }
      return {
        ...state,
        loading: false,
        error: state.summary ? null : error,
      };
    }),
    on(DashboardActions.prefetchSummarySuccess, (state, { key, summary, loadedAt }) => ({
      ...state,
      summaryCache: {
        ...state.summaryCache,
        [key]: { data: summary, loadedAt },
      },
      ...(state.activeSummaryKey === key && !state.summary
        ? { summary, loading: false, error: null }
        : {}),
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
    on(DashboardActions.loadMetricAssets, (state) => ({
      ...state,
      metricAssets: null,
      metricLoading: true,
      metricError: null,
    })),
    on(DashboardActions.loadMetricAssetsSuccess, (state, { assets }) => ({
      ...state,
      metricAssets: assets,
      metricLoading: false,
    })),
    on(DashboardActions.loadMetricAssetsFailure, (state, { error }) => ({
      ...state,
      metricLoading: false,
      metricError: error,
    })),
    on(DashboardActions.clearMetricAssets, (state) => ({
      ...state,
      metricAssets: null,
      metricLoading: false,
      metricError: null,
    })),
    on(
      AssetsActions.createAssetSuccess,
      AssetsActions.updateAssetSuccess,
      AssetsActions.uploadImageSuccess,
      AssetsActions.removeImageSuccess,
      AssetsActions.sendToRepairSuccess,
      AssetsActions.markRepairedSuccess,
      AssetsActions.retireAssetSuccess,
      AssetsActions.deleteAssetSuccess,
      AssignmentsActions.assignAssetSuccess,
      AssignmentsActions.returnAssetSuccess,
      CategoriesActions.createCategorySuccess,
      CategoriesActions.updateCategorySuccess,
      CategoriesActions.deactivateCategorySuccess,
      EmployeesActions.createEmployeeSuccess,
      EmployeesActions.updateEmployeeSuccess,
      EmployeesActions.deactivateEmployeeSuccess,
      ClientsActions.createClientSuccess,
      ClientsActions.updateClientSuccess,
      ClientsActions.deactivateClientSuccess,
      clearCache,
    ),
  ),
});
