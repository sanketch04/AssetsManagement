// NgRx actions for loading the dashboard summary.

import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { DashboardSummaryDto } from '../../../core/models';

export const DashboardActions = createActionGroup({
  source: 'Dashboard',
  events: {
    'Load Summary': emptyProps(),
    'Load Summary Success': props<{ summary: DashboardSummaryDto }>(),
    'Load Summary Failure': props<{ error: string }>(),
  },
});
