// Selectors exposing the active asset scope and boolean Client-scope flag.

import { createSelector } from '@ngrx/store';
import { ASSET_SCOPE } from '../../models';
import { scopeFeature } from './scope.reducer';

export const selectAssetScope = scopeFeature.selectScope;

export const selectIsClientScope = createSelector(
  selectAssetScope,
  (scope) => scope === ASSET_SCOPE.Client,
);
