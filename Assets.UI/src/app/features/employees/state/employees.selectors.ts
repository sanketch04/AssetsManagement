// Selectors exposing employee directory, dropdown, overview detail, and mutation state.

import { employeesFeature } from './employees.reducer';

export const selectEmployeesPaged = employeesFeature.selectPaged;
export const selectEmployeesLoading = employeesFeature.selectLoading;
export const selectEmployeeDropdown = employeesFeature.selectDropdown;
export const selectEmployeeOverview = employeesFeature.selectOverview;
export const selectEmployeeOverviewLoading = employeesFeature.selectOverviewLoading;
export const selectEmployeeOverviewError = employeesFeature.selectOverviewError;
export const selectEmployeeSaveStatus = employeesFeature.selectSaveStatus;
export const selectEmployeeSaveError = employeesFeature.selectSaveError;
export const selectLastSavedEmployee = employeesFeature.selectLastSavedEmployee;
export const selectEmployeeDeactivateStatus = employeesFeature.selectDeactivateStatus;
