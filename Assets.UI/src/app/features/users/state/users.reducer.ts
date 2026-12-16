// NgRx feature state and reducer for system users list and user management dialog operations.

import { createFeature, createReducer, on } from '@ngrx/store';
import { OperationStatus, PagedRequest, PagedResult, UserDto } from '../../../core/models';
import { AuthActions } from '../../../core/state/auth/auth.actions';
import { ParsedApiError } from '../../../shared/utils/error.util';
import { buildQueryCacheKey, CachedEntry } from '../../../shared/utils/query-cache.util';
import { UsersActions } from './users.actions';

export interface UsersState {
  paged: PagedResult<UserDto> | null;
  query: PagedRequest | null;
  activeQueryKey: string | null;
  listCache: Record<string, CachedEntry<PagedResult<UserDto>>>;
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
  activeQueryKey: null,
  listCache: {},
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
    on(AuthActions.logout, () => initialState),
    on(UsersActions.loadUsers, (state, { query }) => {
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
    on(UsersActions.loadUsersSuccess, (state, { key, paged, loadedAt }) => ({
      ...state,
      listCache: {
        ...state.listCache,
        [key]: { data: paged, loadedAt },
      },
      ...(state.activeQueryKey === key ? { paged, loading: false } : {}),
    })),
    on(UsersActions.loadUsersFailure, (state, { key }) =>
      state.activeQueryKey === key ? { ...state, loading: false } : state,
    ),
    on(UsersActions.createUser, UsersActions.updateUser, (state) => ({
      ...state,
      saveStatus: 'pending',
      saveError: null,
      lastSavedUser: null,
    })),
    on(UsersActions.createUserSuccess, UsersActions.updateUserSuccess, (state, { user }) => ({
      ...state,
      listCache: {},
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
      listCache: {},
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
