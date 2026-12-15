// NgRx feature state and reducer for employee list, dropdown, detail overview, and mutations.

import { createFeature, createReducer, on } from '@ngrx/store';
import { EmployeeFilterRequest } from '../../../core/api/employees.api';
import {
  EmployeeAssetOverviewDto,
  EmployeeDto,
  EmployeeLookupDto,
  OperationStatus,
  PagedResult,
} from '../../../core/models';
import { ParsedApiError } from '../../../shared/utils/error.util';
import { EmployeesActions } from './employees.actions';

export interface EmployeesState {
  paged: PagedResult<EmployeeDto> | null;
  query: EmployeeFilterRequest | null;
  loading: boolean;
  dropdown: EmployeeLookupDto[];
  searchResults: EmployeeLookupDto[];
  overview: EmployeeAssetOverviewDto | null;
  overviewLoading: boolean;
  overviewError: string | null;
  saveStatus: OperationStatus;
  saveError: ParsedApiError | null;
  lastSavedEmployee: EmployeeDto | null;
  deactivateStatus: OperationStatus;
}

const initialState: EmployeesState = {
  paged: null,
  query: null,
  loading: true,
  dropdown: [],
  searchResults: [],
  overview: null,
  overviewLoading: true,
  overviewError: null,
  saveStatus: 'idle',
  saveError: null,
  lastSavedEmployee: null,
  deactivateStatus: 'idle',
};

export const employeesFeature = createFeature({
  name: 'employees',
  reducer: createReducer(
    initialState,
    on(EmployeesActions.loadEmployees, (state, { query }) => ({
      ...state,
      query,
      loading: true,
    })),
    on(EmployeesActions.loadEmployeesSuccess, (state, { paged }) => ({
      ...state,
      paged,
      loading: false,
    })),
    on(EmployeesActions.loadEmployeesFailure, (state) => ({
      ...state,
      loading: false,
    })),
    on(EmployeesActions.loadDropdownSuccess, (state, { employees }) => ({
      ...state,
      dropdown: employees,
    })),
    on(EmployeesActions.searchEmployeesSuccess, (state, { employees }) => ({
      ...state,
      searchResults: employees,
    })),
    on(EmployeesActions.clearOverview, (state) => ({
      ...state,
      overview: null,
      overviewLoading: false,
      overviewError: null,
    })),
    on(EmployeesActions.loadOverview, (state) => ({
      ...state,
      overview: null,
      overviewLoading: true,
      overviewError: null,
    })),
    on(EmployeesActions.loadOverviewSuccess, (state, { overview }) => ({
      ...state,
      overview,
      overviewLoading: false,
    })),
    on(EmployeesActions.loadOverviewFailure, (state, { error }) => ({
      ...state,
      overviewLoading: false,
      overviewError: error,
    })),
    on(EmployeesActions.createEmployee, EmployeesActions.updateEmployee, (state) => ({
      ...state,
      saveStatus: 'pending',
      saveError: null,
      lastSavedEmployee: null,
    })),
    on(EmployeesActions.createEmployeeSuccess, EmployeesActions.updateEmployeeSuccess, (state, { employee }) => ({
      ...state,
      saveStatus: 'succeeded',
      saveError: null,
      lastSavedEmployee: employee,
    })),
    on(EmployeesActions.createEmployeeFailure, EmployeesActions.updateEmployeeFailure, (state, { error }) => ({
      ...state,
      saveStatus: 'failed',
      saveError: error,
    })),
    on(EmployeesActions.deactivateEmployee, (state) => ({
      ...state,
      deactivateStatus: 'pending',
    })),
    on(EmployeesActions.deactivateEmployeeSuccess, (state) => ({
      ...state,
      deactivateStatus: 'succeeded',
    })),
    on(EmployeesActions.deactivateEmployeeFailure, (state) => ({
      ...state,
      deactivateStatus: 'failed',
    })),
    on(EmployeesActions.resetSaveStatus, (state) => ({
      ...state,
      saveStatus: 'idle',
      saveError: null,
      lastSavedEmployee: null,
    })),
    on(EmployeesActions.resetDeactivateStatus, (state) => ({
      ...state,
      deactivateStatus: 'idle',
    })),
  ),
});
