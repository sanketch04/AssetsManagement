// Selectors exposing category list data, loading flags, and save/deactivate operation states.

import { categoriesFeature } from './categories.reducer';

export const selectCategoriesPaged = categoriesFeature.selectPaged;
export const selectCategoriesLoading = categoriesFeature.selectLoading;
export const selectCategorySaveStatus = categoriesFeature.selectSaveStatus;
export const selectCategorySaveError = categoriesFeature.selectSaveError;
export const selectLastSavedCategory = categoriesFeature.selectLastSavedCategory;
export const selectCategoryDeactivateStatus = categoriesFeature.selectDeactivateStatus;
