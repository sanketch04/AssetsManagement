// Selectors exposing dashboard categories, active filter, summary data, KPI popup details, and status flags.

import { dashboardFeature } from './dashboard.reducer';

export const selectDashboardCategories = dashboardFeature.selectCategories;
export const selectSelectedCategoryId = dashboardFeature.selectSelectedCategoryId;
export const selectDashboardSummary = dashboardFeature.selectSummary;
export const selectDashboardLoading = dashboardFeature.selectLoading;
export const selectDashboardError = dashboardFeature.selectError;
export const selectDashboardDetailsAssets = dashboardFeature.selectDetailsAssets;
export const selectDashboardDetailsEmployees = dashboardFeature.selectDetailsEmployees;
export const selectDashboardDetailsLoading = dashboardFeature.selectDetailsLoading;
export const selectDashboardDetailsError = dashboardFeature.selectDetailsError;
