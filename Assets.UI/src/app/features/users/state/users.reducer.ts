// NgRx feature state and reducer for system users list and user management dialog operations.

import { createFeature, createReducer, on } from '@ngrx/store';
import { OperationStatus, PagedRequest, PagedResult, UserDto } from '../../../core/models';
import { ParsedApiError } from '../../../shared/utils/error.util';
import { UsersActions } from './users.actions';

export interface UsersState {
  paged: PagedResult<UserDto> | null;
  query: PagedRequest | null;
  loading: boolean;
  saveStatus: OperationStatus;
  saveError: ParsedApiError | null;
  lastSavedUser: UserDto | null;
  passwordStatus: OperationStatus;
  passwordError: ParsedApiError | null;
  deactivateStatus: OperationStatus;
}

const initialState: UsersState = {
  paged: null,
  query: null,
  loading: true,
  saveStatus: 'idle',
  saveError: null,
  lastSavedUser: null,
  passwordStatus: 'idle',
  passwordError: null,
  deactivateStatus: 'idle',
};

export const usersFeature = createFeature({
  name: 'users',
  reducer: createReducer(
    initialState,
    on(UsersActions.loadUsers, (state, { query }) => ({
      ...state,
      query,
      loading: true,
    })),
    on(UsersActions.loadUsersSuccess, (state, { paged }) => ({
      ...state,
      paged,
      loading: false,
    })),
    on(UsersActions.loadUsersFailure, (state) => ({
      ...state,
      loading: false,
    })),
    on(UsersActions.createUser, UsersActions.updateUser, (state) => ({
      ...state,
      saveStatus: 'pending',
      saveError: null,
      lastSavedUser: null,
    })),
    on(UsersActions.createUserSuccess, UsersActions.updateUserSuccess, (state, { user }) => ({
      ...state,
      saveStatus: 'succeeded',
      saveError: null,
      lastSavedUser: user,
    })),
    on(UsersActions.createUserFailure, UsersActions.updateUserFailure, (state, { error }) => ({
      ...state,
      saveStatus: 'failed',
      saveError: error,
    })),
    on(UsersActions.resetPassword, (state) => ({
      ...state,
      passwordStatus: 'pending',
      passwordError: null,
    })),
    on(UsersActions.resetPasswordSuccess, (state) => ({
      ...state,
      passwordStatus: 'succeeded',
      passwordError: null,
    })),
    on(UsersActions.resetPasswordFailure, (state, { error }) => ({
      ...state,
      passwordStatus: 'failed',
      passwordError: error,
    })),
    on(UsersActions.deactivateUser, (state) => ({
      ...state,
      deactivateStatus: 'pending',
    })),
    on(UsersActions.deactivateUserSuccess, (state) => ({
      ...state,
      deactivateStatus: 'succeeded',
    })),
    on(UsersActions.deactivateUserFailure, (state) => ({
      ...state,
      deactivateStatus: 'failed',
    })),
    on(UsersActions.resetSaveStatus, (state) => ({
      ...state,
      saveStatus: 'idle',
      saveError: null,
      lastSavedUser: null,
    })),
    on(UsersActions.resetPasswordStatus, (state) => ({
      ...state,
      passwordStatus: 'idle',
      passwordError: null,
    })),
    on(UsersActions.resetDeactivateStatus, (state) => ({
      ...state,
      deactivateStatus: 'idle',
    })),
  ),
});
