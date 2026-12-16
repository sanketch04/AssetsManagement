// Side effects for assignments: API calls through AssignmentsApi and EmployeesApi with toast notifications.

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, exhaustMap, filter, map, of, switchMap, withLatestFrom } from 'rxjs';
import { AssignmentsApi } from '../../../core/api/assignments.api';
import { EmployeesApi } from '../../../core/api/employees.api';
import { ToastService } from '../../../core/services/toast.service';
import { extractApiError } from '../../../shared/utils/error.util';
import { buildQueryCacheKey } from '../../../shared/utils/query-cache.util';
import { AssignmentsActions } from './assignments.actions';
import { assignmentsFeature } from './assignments.reducer';

@Injectable()
export class AssignmentsEffects {
  // #region Fields

  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly assignmentsApi = inject(AssignmentsApi);
  private readonly employeesApi = inject(EmployeesApi);
  private readonly toastService = inject(ToastService);

  // #endregion

  // #region Effects

  loadAssignments$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssignmentsActions.loadAssignments),
      switchMap(({ query }) => {
        const key = buildQueryCacheKey(query);
        return this.assignmentsApi.getPaged(query).pipe(
          map((paged) =>
            AssignmentsActions.loadAssignmentsSuccess({
              key,
              paged,
              loadedAt: Date.now(),
            }),
          ),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to load assignments.').message);
            return of(AssignmentsActions.loadAssignmentsFailure({ key }));
          }),
        );
      }),
    ),
  );

  loadEmployeeDropdown$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssignmentsActions.loadEmployeeDropdown),
      withLatestFrom(this.store.select(assignmentsFeature.selectEmployeesLoaded)),
      filter(([, loaded]) => !loaded),
      switchMap(([{ notifyOnError }]) =>
        this.employeesApi.getDropdown().pipe(
          map((employees) => AssignmentsActions.loadEmployeeDropdownSuccess({ employees })),
          catchError((err: unknown) => {
            if (notifyOnError) {
              this.toastService.error(
                extractApiError(err, 'Failed to load employees dropdown.').message,
              );
            }
            return of(AssignmentsActions.loadEmployeeDropdownFailure());
          }),
        ),
      ),
    ),
  );

  assignAsset$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssignmentsActions.assignAsset),
      exhaustMap(({ request }) =>
        this.assignmentsApi.assign(request).pipe(
          map((assignment) => {
            this.toastService.success('Asset assigned successfully.');
            return AssignmentsActions.assignAssetSuccess({ assignment });
          }),
          catchError((err: unknown) =>
            of(
              AssignmentsActions.assignAssetFailure({
                error: extractApiError(err, 'Failed to assign asset.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  returnAsset$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssignmentsActions.returnAsset),
      exhaustMap(({ assignmentId, request }) =>
        this.assignmentsApi.returnAsset(assignmentId, request).pipe(
          map((assignment) => {
            this.toastService.success('Asset collected successfully.');
            return AssignmentsActions.returnAssetSuccess({ assignment });
          }),
          catchError((err: unknown) =>
            of(
              AssignmentsActions.returnAssetFailure({
                error: extractApiError(err, 'Failed to collect asset.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  // #endregion
}
