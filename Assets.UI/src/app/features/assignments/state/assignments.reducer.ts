// NgRx feature state and reducer for asset assignment history, dropdown options, and issue/return operations.

import { createFeature, createReducer, on } from '@ngrx/store';
import {
  AssetAssignmentDto,
  AssignmentFilterRequest,
  EmployeeLookupDto,
  OperationStatus,
  PagedResult,
} from '../../../core/models';
import { AuthActions } from '../../../core/state/auth/auth.actions';
import { ScopeActions } from '../../../core/state/scope/scope.actions';
import { ParsedApiError } from '../../../shared/utils/error.util';
import { buildQueryCacheKey, CachedEntry } from '../../../shared/utils/query-cache.util';
import { AssetsActions } from '../../assets/state/assets.actions';
import { ClientsActions } from '../../clients/state/clients.actions';
import { EmployeesActions } from '../../employees/state/employees.actions';
import { AssignmentsActions } from './assignments.actions';

export interface AssignmentsState {
  paged: PagedResult<AssetAssignmentDto> | null;
  query: AssignmentFilterRequest | null;
  activeQueryKey: string | null;
  listCache: Record<string, CachedEntry<PagedResult<AssetAssignmentDto>>>;
  loading: boolean;
  employees: EmployeeLookupDto[];
  employeesLoaded: boolean;
  operationStatus: OperationStatus;
  operationError: ParsedApiError | null;
}

const initialState: AssignmentsState = {
  paged: null,
  query: null,
  activeQueryKey: null,
  listCache: {},
  loading: true,
  employees: [],
  employeesLoaded: false,
  operationStatus: 'idle',
  operationError: null,
};

export const assignmentsFeature = createFeature({
  name: 'assignments',
  reducer: createReducer(
    initialState,
    on(AuthActions.logout, () => initialState),
    on(ScopeActions.setScope, (state) => ({
      ...state,
      paged: null,
      activeQueryKey: null,
      loading: true,
    })),
    on(AssignmentsActions.loadAssignments, (state, { query }) => {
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
    on(AssignmentsActions.loadAssignmentsSuccess, (state, { key, paged, loadedAt }) => ({
      ...state,
      listCache: {
        ...state.listCache,
        [key]: { data: paged, loadedAt },
      },
      ...(state.activeQueryKey === key ? { paged, loading: false } : {}),
    })),
    on(AssignmentsActions.loadAssignmentsFailure, (state, { key }) =>
      state.activeQueryKey === key ? { ...state, loading: false } : state,
    ),
    on(AssignmentsActions.loadEmployeeDropdownSuccess, (state, { employees }) => ({
      ...state,
      employees,
      employeesLoaded: true,
    })),
    on(AssignmentsActions.assignAsset, AssignmentsActions.returnAsset, (state) => ({
      ...state,
      operationStatus: 'pending',
      operationError: null,
    })),
    on(AssignmentsActions.assignAssetSuccess, AssignmentsActions.returnAssetSuccess, (state) => ({
      ...state,
      listCache: {},
      operationStatus: 'succeeded',
      operationError: null,
    })),
    on(AssignmentsActions.assignAssetFailure, AssignmentsActions.returnAssetFailure, (state, { error }) => ({
      ...state,
      operationStatus: 'failed',
      operationError: error,
    })),
    on(AssignmentsActions.resetOperationStatus, (state) => ({
      ...state,
      operationStatus: 'idle',
      operationError: null,
    })),
    on(
      AssetsActions.createAssetSuccess,
      AssetsActions.updateAssetSuccess,
      AssetsActions.deleteAssetSuccess,
      ClientsActions.updateClientSuccess,
      (state) => ({
        ...state,
        listCache: {},
      }),
    ),
    on(
      EmployeesActions.createEmployeeSuccess,
      EmployeesActions.updateEmployeeSuccess,
      EmployeesActions.deactivateEmployeeSuccess,
      (state) => ({
        ...state,
        listCache: {},
        employeesLoaded: false,
      }),
    ),
  ),
});
