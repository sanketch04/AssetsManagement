// Side effects for assignments: API calls through AssignmentsApi and EmployeesApi with toast notifications.

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of, switchMap } from 'rxjs';
import { AssignmentsApi } from '../../../core/api/assignments.api';
import { EmployeesApi } from '../../../core/api/employees.api';
import { ToastService } from '../../../core/services/toast.service';
import { extractApiError } from '../../../shared/utils/error.util';
import { AssignmentsActions } from './assignments.actions';

@Injectable()
export class AssignmentsEffects {
  // #region Fields

  private readonly actions$ = inject(Actions);
  private readonly assignmentsApi = inject(AssignmentsApi);
  private readonly employeesApi = inject(EmployeesApi);
  private readonly toastService = inject(ToastService);

  // #endregion

  // #region Effects

  loadAssignments$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssignmentsActions.loadAssignments),
      switchMap(({ query }) =>
        this.assignmentsApi.getPaged(query).pipe(
          map((paged) => AssignmentsActions.loadAssignmentsSuccess({ paged })),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to load assignments.').message);
            return of(AssignmentsActions.loadAssignmentsFailure());
          }),
        ),
      ),
    ),
  );

  loadEmployeeDropdown$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AssignmentsActions.loadEmployeeDropdown),
      switchMap(({ notifyOnError }) =>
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
