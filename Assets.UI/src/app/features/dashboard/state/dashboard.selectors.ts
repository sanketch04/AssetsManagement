// Selectors exposing dashboard summary, loading state, and error message from the store.

import { dashboardFeature } from './dashboard.reducer';

export const selectDashboardSummary = dashboardFeature.selectSummary;
export const selectDashboardLoading = dashboardFeature.selectLoading;
export const selectDashboardError = dashboardFeature.selectError;
