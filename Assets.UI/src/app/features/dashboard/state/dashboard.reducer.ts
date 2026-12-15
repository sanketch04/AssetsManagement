// NgRx feature state and reducer for dashboard categories, selected filter, and summary data.

import { createFeature, createReducer, on } from '@ngrx/store';
import { CategoryDto, DashboardSummaryDto } from '../../../core/models';
import { DashboardActions } from './dashboard.actions';

export interface DashboardState {
  categories: CategoryDto[];
  selectedCategoryId: number | null;
  summary: DashboardSummaryDto | null;
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  categories: [],
  selectedCategoryId: null,
  summary: null,
  loading: true,
  error: null,
};

export const dashboardFeature = createFeature({
  name: 'dashboard',
  reducer: createReducer(
    initialState,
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
  ),
});
