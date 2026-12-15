// Side effects for fetching the dashboard summary from DashboardApi.

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { DashboardApi } from '../../../core/api/dashboard.api';
import { extractApiError } from '../../../shared/utils/error.util';
import { DashboardActions } from './dashboard.actions';

@Injectable()
export class DashboardEffects {
  // #region Fields

  private readonly actions$ = inject(Actions);
  private readonly dashboardApi = inject(DashboardApi);

  // #endregion

  // #region Effects

  loadSummary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.loadSummary),
      switchMap(() =>
        this.dashboardApi.getSummary().pipe(
          map((summary) => DashboardActions.loadSummarySuccess({ summary })),
          catchError((err: unknown) =>
            of(
              DashboardActions.loadSummaryFailure({
                error: extractApiError(err, 'Failed to load dashboard summary.').message,
              }),
            ),
          ),
        ),
      ),
    ),
  );

  // #endregion
}
