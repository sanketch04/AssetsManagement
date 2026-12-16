// Root NgRx reducer storing session-cached active categories and clients dropdown lookups.

import { createFeature, createReducer, on } from '@ngrx/store';
import { CategoryDto, ClientLookupDto } from '../../models';
import { AuthActions } from '../auth/auth.actions';
import { ReferenceActions } from './reference.actions';

export interface ReferenceState {
  categories: CategoryDto[];
  categoriesLoaded: boolean;
  clients: ClientLookupDto[];
  clientsLoaded: boolean;
}

const initialState: ReferenceState = {
  categories: [],
  categoriesLoaded: false,
  clients: [],
  clientsLoaded: false,
};

export const referenceFeature = createFeature({
  name: 'reference',
  reducer: createReducer(
    initialState,
    on(AuthActions.logout, () => initialState),
    on(ReferenceActions.loadCategoriesSuccess, (state, { categories }) => ({
      ...state,
      categories,
      categoriesLoaded: true,
    })),
    on(ReferenceActions.loadCategoriesFailure, (state) => ({
      ...state,
      categoriesLoaded: true,
    })),
    on(ReferenceActions.invalidateCategories, (state) => ({
      ...state,
      categories: [],
      categoriesLoaded: false,
    })),
    on(ReferenceActions.loadClientsSuccess, (state, { clients }) => ({
      ...state,
      clients,
      clientsLoaded: true,
    })),
    on(ReferenceActions.loadClientsFailure, (state) => ({
      ...state,
      clientsLoaded: true,
    })),
    on(ReferenceActions.invalidateClients, (state) => ({
      ...state,
      clients: [],
      clientsLoaded: false,
    })),
  ),
});
