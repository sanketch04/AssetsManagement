// NgRx feature state and reducer for asset assignment history, dropdown options, and issue/return operations.

import { createFeature, createReducer, on } from '@ngrx/store';
import {
  AssetAssignmentDto,
  AssignmentFilterRequest,
  EmployeeLookupDto,
  OperationStatus,
  PagedResult,
} from '../../../core/models';
import { ScopeActions } from '../../../core/state/scope/scope.actions';
import { ParsedApiError } from '../../../shared/utils/error.util';
import { AssignmentsActions } from './assignments.actions';

export interface AssignmentsState {
  paged: PagedResult<AssetAssignmentDto> | null;
  query: AssignmentFilterRequest | null;
  loading: boolean;
  employees: EmployeeLookupDto[];
  operationStatus: OperationStatus;
  operationError: ParsedApiError | null;
}

const initialState: AssignmentsState = {
  paged: null,
  query: null,
  loading: true,
  employees: [],
  operationStatus: 'idle',
  operationError: null,
};

export const assignmentsFeature = createFeature({
  name: 'assignments',
  reducer: createReducer(
    initialState,
    on(ScopeActions.setScope, (state) => ({
      ...state,
      paged: null,
      loading: true,
    })),
    on(AssignmentsActions.loadAssignments, (state, { query }) => ({
      ...state,
      query,
      loading: true,
    })),
    on(AssignmentsActions.loadAssignmentsSuccess, (state, { paged }) => ({
      ...state,
      paged,
      loading: false,
    })),
    on(AssignmentsActions.loadAssignmentsFailure, (state) => ({
      ...state,
      loading: false,
    })),
    on(AssignmentsActions.loadEmployeeDropdownSuccess, (state, { employees }) => ({
      ...state,
      employees,
    })),
    on(AssignmentsActions.assignAsset, AssignmentsActions.returnAsset, (state) => ({
      ...state,
      operationStatus: 'pending',
      operationError: null,
    })),
    on(AssignmentsActions.assignAssetSuccess, AssignmentsActions.returnAssetSuccess, (state) => ({
      ...state,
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
  ),
});
