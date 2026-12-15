// Selectors exposing dashboard categories, active filter, summary data, and status flags.

import { dashboardFeature } from './dashboard.reducer';

export const selectDashboardCategories = dashboardFeature.selectCategories;
export const selectSelectedCategoryId = dashboardFeature.selectSelectedCategoryId;
export const selectDashboardSummary = dashboardFeature.selectSummary;
export const selectDashboardLoading = dashboardFeature.selectLoading;
export const selectDashboardError = dashboardFeature.selectError;
