// NgRx actions for loading, creating, updating, and deactivating asset categories.

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { CategoryFilterRequest } from '../../../core/api/categories.api';
import {
  CategoryDto,
  CategoryFieldDefinitionDto,
  CreateCategoryDto,
  PagedResult,
  UpdateCategoryDto,
} from '../../../core/models';
import { ParsedApiError } from '../../../shared/utils/error.util';

export const CategoriesActions = createActionGroup({
  source: 'Categories',
  events: {
    'Load Categories': props<{ query: CategoryFilterRequest }>(),
    'Load Categories Success': props<{
      key: string;
      paged: PagedResult<CategoryDto>;
      loadedAt: number;
    }>(),
    'Load Categories Failure': props<{ key: string }>(),
    'Load Field Template': props<{ categoryId: number }>(),
    'Load Field Template Success': props<{ fields: CategoryFieldDefinitionDto[] }>(),
    'Load Field Template Failure': emptyProps(),
    'Create Category': props<{ request: CreateCategoryDto }>(),
    'Create Category Success': props<{ category: CategoryDto }>(),
    'Create Category Failure': props<{ error: ParsedApiError }>(),
    'Update Category': props<{ id: number; request: UpdateCategoryDto }>(),
    'Update Category Success': props<{ category: CategoryDto }>(),
    'Update Category Failure': props<{ error: ParsedApiError }>(),
    'Deactivate Category': props<{ id: number }>(),
    'Deactivate Category Success': emptyProps(),
    'Deactivate Category Failure': emptyProps(),
    'Reset Save Status': emptyProps(),
    'Reset Deactivate Status': emptyProps(),
  },
});
