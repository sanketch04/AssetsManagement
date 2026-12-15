// NgRx actions for initializing dashboard categories and loading filtered summary data.

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { CategoryDto, DashboardSummaryDto } from '../../../core/models';

export const DashboardActions = createActionGroup({
  source: 'Dashboard',
  events: {
    'Initialize Dashboard': emptyProps(),
    'Initialize Dashboard Categories Loaded': props<{
      categories: CategoryDto[];
      selectedCategoryId: number | null;
    }>(),
    'Select Category': props<{ categoryId: number | null }>(),
    'Load Summary': props<{ categoryId: number | null }>(),
    'Load Summary Success': props<{ summary: DashboardSummaryDto }>(),
    'Load Summary Failure': props<{ error: string }>(),
  },
});
