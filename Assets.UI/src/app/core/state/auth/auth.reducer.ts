// NgRx feature state and reducer for the authenticated session, hydrated from localStorage.

import { createFeature, createReducer, on } from '@ngrx/store';
import { ParsedApiError } from '../../../shared/utils/error.util';
import { CurrentUserDto } from '../../models';
import { AuthActions } from './auth.actions';
import { loadAuthSessionFromStorage } from './auth.storage';

export interface AuthState {
  token: string | null;
  expiresAtUtc: string | null;
  user: CurrentUserDto | null;
  loading: boolean;
  error: ParsedApiError | null;
}

const stored = loadAuthSessionFromStorage();

const initialState: AuthState = {
  token: stored.token,
  expiresAtUtc: stored.expiresAtUtc,
  user: stored.user,
  loading: false,
  error: null,
};

export const authFeature = createFeature({
  name: 'auth',
  reducer: createReducer(
    initialState,
    on(AuthActions.login, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(AuthActions.loginSuccess, (state, { response }) => ({
      ...state,
      token: response.token,
      expiresAtUtc: response.expiresAtUtc,
      user: response.user,
      loading: false,
      error: null,
    })),
    on(AuthActions.loginFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),
    on(AuthActions.clearError, (state) => ({
      ...state,
      error: null,
    })),
    on(AuthActions.refreshMeSuccess, (state, { user }) => ({
      ...state,
      user,
    })),
    on(AuthActions.logout, (state) => ({
      ...state,
      token: null,
      expiresAtUtc: null,
      user: null,
      loading: false,
      error: null,
    })),
  ),
});
