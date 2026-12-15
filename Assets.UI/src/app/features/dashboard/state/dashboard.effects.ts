// Side effects for fetching active dashboard categories and filtered summary metrics.

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { CategoriesApi } from '../../../core/api/categories.api';
import { DashboardApi } from '../../../core/api/dashboard.api';
import { extractApiError } from '../../../shared/utils/error.util';
import { DashboardActions } from './dashboard.actions';

@Injectable()
export class DashboardEffects {
  // #region Fields

  private readonly actions$ = inject(Actions);
  private readonly dashboardApi = inject(DashboardApi);
  private readonly categoriesApi = inject(CategoriesApi);

  // #endregion

  // #region Effects

  initializeDashboard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.initializeDashboard),
      switchMap(() =>
        this.categoriesApi
          .getPaged({ page: 1, pageSize: 100, isActive: true, sortBy: 'name', sortDirection: 'asc' })
          .pipe(
            switchMap((res) => {
              const laptop =
                res.items.find(
                  (c) =>
                    c.code.toUpperCase() === 'LAP' || c.name.trim().toLowerCase() === 'laptop',
                ) ?? res.items.find((c) => c.name.toLowerCase().includes('laptop'));
              const selectedCategoryId = laptop ? laptop.id : null;
              return of(
                DashboardActions.initializeDashboardCategoriesLoaded({
                  categories: res.items,
                  selectedCategoryId,
                }),
                DashboardActions.loadSummary({ categoryId: selectedCategoryId }),
              );
            }),
            catchError(() =>
              of(
                DashboardActions.initializeDashboardCategoriesLoaded({
                  categories: [],
                  selectedCategoryId: null,
                }),
                DashboardActions.loadSummary({ categoryId: null }),
              ),
            ),
          ),
      ),
    ),
  );

  selectCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.selectCategory),
      map(({ categoryId }) => DashboardActions.loadSummary({ categoryId })),
    ),
  );

  loadSummary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DashboardActions.loadSummary),
      switchMap(({ categoryId }) =>
        this.dashboardApi.getSummary(categoryId).pipe(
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
