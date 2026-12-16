// NgRx root feature reducer holding the active asset scope (defaults to Company on every load).

import { createFeature, createReducer, on } from '@ngrx/store';
import { ASSET_SCOPE, AssetScope } from '../../models';
import { AuthActions } from '../auth/auth.actions';
import { ScopeActions } from './scope.actions';

export interface ScopeState {
  scope: AssetScope;
}

const initialState: ScopeState = {
  scope: ASSET_SCOPE.Company,
};

export const scopeFeature = createFeature({
  name: 'scope',
  reducer: createReducer(
    initialState,
    on(ScopeActions.setScope, (state, { scope }) => ({
      ...state,
      scope,
    })),
    on(ScopeActions.resetScope, () => initialState),
    on(AuthActions.logout, () => initialState),
  ),
});
