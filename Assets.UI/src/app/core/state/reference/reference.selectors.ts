// Selectors exposing session-cached categories and clients lookup lists.

import { referenceFeature } from './reference.reducer';

export const selectReferenceCategories = referenceFeature.selectCategories;
export const selectCategoriesLoaded = referenceFeature.selectCategoriesLoaded;
export const selectReferenceClients = referenceFeature.selectClients;
export const selectClientsLoaded = referenceFeature.selectClientsLoaded;
