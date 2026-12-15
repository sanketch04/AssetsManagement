// NgRx feature state and reducer for categories list, field templates, and dialog mutation status.

import { createFeature, createReducer, on } from '@ngrx/store';
import { CategoryFilterRequest } from '../../../core/api/categories.api';
import {
  CategoryDto,
  CategoryFieldDefinitionDto,
  OperationStatus,
  PagedResult,
} from '../../../core/models';
import { ParsedApiError } from '../../../shared/utils/error.util';
import { CategoriesActions } from './categories.actions';

export interface CategoriesState {
  paged: PagedResult<CategoryDto> | null;
  query: CategoryFilterRequest | null;
  loading: boolean;
  fieldTemplate: CategoryFieldDefinitionDto[];
  saveStatus: OperationStatus;
  saveError: ParsedApiError | null;
  lastSavedCategory: CategoryDto | null;
  deactivateStatus: OperationStatus;
}

const initialState: CategoriesState = {
  paged: null,
  query: null,
  loading: true,
  fieldTemplate: [],
  saveStatus: 'idle',
  saveError: null,
  lastSavedCategory: null,
  deactivateStatus: 'idle',
};

export const categoriesFeature = createFeature({
  name: 'categories',
  reducer: createReducer(
    initialState,
    on(CategoriesActions.loadCategories, (state, { query }) => ({
      ...state,
      query,
      loading: true,
    })),
    on(CategoriesActions.loadCategoriesSuccess, (state, { paged }) => ({
      ...state,
      paged,
      loading: false,
    })),
    on(CategoriesActions.loadCategoriesFailure, (state) => ({
      ...state,
      loading: false,
    })),
    on(CategoriesActions.loadFieldTemplateSuccess, (state, { fields }) => ({
      ...state,
      fieldTemplate: fields,
    })),
    on(CategoriesActions.loadFieldTemplateFailure, (state) => ({
      ...state,
      fieldTemplate: [],
    })),
    on(CategoriesActions.createCategory, CategoriesActions.updateCategory, (state) => ({
      ...state,
      saveStatus: 'pending',
      saveError: null,
      lastSavedCategory: null,
    })),
    on(CategoriesActions.createCategorySuccess, CategoriesActions.updateCategorySuccess, (state, { category }) => ({
      ...state,
      saveStatus: 'succeeded',
      saveError: null,
      lastSavedCategory: category,
    })),
    on(CategoriesActions.createCategoryFailure, CategoriesActions.updateCategoryFailure, (state, { error }) => ({
      ...state,
      saveStatus: 'failed',
      saveError: error,
    })),
    on(CategoriesActions.deactivateCategory, (state) => ({
      ...state,
      deactivateStatus: 'pending',
    })),
    on(CategoriesActions.deactivateCategorySuccess, (state) => ({
      ...state,
      deactivateStatus: 'succeeded',
    })),
    on(CategoriesActions.deactivateCategoryFailure, (state) => ({
      ...state,
      deactivateStatus: 'failed',
    })),
    on(CategoriesActions.resetSaveStatus, (state) => ({
      ...state,
      saveStatus: 'idle',
      saveError: null,
      lastSavedCategory: null,
    })),
    on(CategoriesActions.resetDeactivateStatus, (state) => ({
      ...state,
      deactivateStatus: 'idle',
    })),
  ),
});
