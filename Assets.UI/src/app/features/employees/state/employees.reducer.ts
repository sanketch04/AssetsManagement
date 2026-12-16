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
import { AuthActions } from '../../../core/state/auth/auth.actions';
import { ParsedApiError } from '../../../shared/utils/error.util';
import { buildQueryCacheKey, CachedEntry } from '../../../shared/utils/query-cache.util';
import { AssignmentsActions } from '../../assignments/state/assignments.actions';
import { EmployeesActions } from './employees.actions';

export interface EmployeesState {
  paged: PagedResult<EmployeeDto> | null;
  query: EmployeeFilterRequest | null;
  activeQueryKey: string | null;
  listCache: Record<string, CachedEntry<PagedResult<EmployeeDto>>>;
  loading: boolean;
  dropdown: EmployeeLookupDto[];
  dropdownLoaded: boolean;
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
  activeQueryKey: null,
  listCache: {},
  loading: true,
  dropdown: [],
  dropdownLoaded: false,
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
    on(AuthActions.logout, () => initialState),
    on(EmployeesActions.loadEmployees, (state, { query }) => {
      const key = buildQueryCacheKey(query);
      const cached = state.listCache[key];
      return {
        ...state,
        query,
        activeQueryKey: key,
        paged: cached ? cached.data : null,
        loading: !cached,
      };
    }),
    on(EmployeesActions.loadEmployeesSuccess, (state, { key, paged, loadedAt }) => ({
      ...state,
      listCache: {
        ...state.listCache,
        [key]: { data: paged, loadedAt },
      },
      ...(state.activeQueryKey === key ? { paged, loading: false } : {}),
    })),
    on(EmployeesActions.loadEmployeesFailure, (state, { key }) =>
      state.activeQueryKey === key ? { ...state, loading: false } : state,
    ),
    on(EmployeesActions.loadDropdownSuccess, (state, { employees }) => ({
      ...state,
      dropdown: employees,
      dropdownLoaded: true,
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
      listCache: {},
      dropdownLoaded: false,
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
      listCache: {},
      dropdownLoaded: false,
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
    on(AssignmentsActions.assignAssetSuccess, AssignmentsActions.returnAssetSuccess, (state) => ({
      ...state,
      listCache: {},
    })),
  ),
});
