// Side effects for employees: API calls through EmployeesApi and notification toasts.

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, exhaustMap, filter, map, of, switchMap, withLatestFrom } from 'rxjs';
import { EmployeesApi } from '../../../core/api/employees.api';
import { ToastService } from '../../../core/services/toast.service';
import { extractApiError } from '../../../shared/utils/error.util';
import { buildQueryCacheKey } from '../../../shared/utils/query-cache.util';
import { EmployeesActions } from './employees.actions';
import { employeesFeature } from './employees.reducer';

@Injectable()
export class EmployeesEffects {
  // #region Fields

  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly employeesApi = inject(EmployeesApi);
  private readonly toastService = inject(ToastService);

  // #endregion

  // #region Effects

  loadEmployees$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeesActions.loadEmployees),
      switchMap(({ query }) => {
        const key = buildQueryCacheKey(query);
        return this.employeesApi.getPaged(query).pipe(
          map((paged) =>
            EmployeesActions.loadEmployeesSuccess({
              key,
              paged,
              loadedAt: Date.now(),
            }),
          ),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to load employees.').message);
            return of(EmployeesActions.loadEmployeesFailure({ key }));
          }),
        );
      }),
    ),
  );

  loadDropdown$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeesActions.loadDropdown),
      withLatestFrom(this.store.select(employeesFeature.selectDropdownLoaded)),
      filter(([, loaded]) => !loaded),
      switchMap(([{ notifyOnError }]) =>
        this.employeesApi.getDropdown().pipe(
          map((employees) => EmployeesActions.loadDropdownSuccess({ employees })),
          catchError((err: unknown) => {
            if (notifyOnError) {
              this.toastService.error(
                extractApiError(err, 'Failed to load employees dropdown.').message,
              );
            }
            return of(EmployeesActions.loadDropdownFailure());
          }),
        ),
      ),
    ),
  );

  searchEmployees$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeesActions.searchEmployees),
      switchMap(({ query }) =>
        this.employeesApi.search(query).pipe(
          map((employees) => EmployeesActions.searchEmployeesSuccess({ employees })),
          catchError(() => of(EmployeesActions.searchEmployeesFailure())),
        ),
      ),
    ),
  );

  loadOverview$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeesActions.loadOverview),
      switchMap(({ employeeId }) =>
        this.employeesApi.getAssets(employeeId).pipe(
          map((overview) => EmployeesActions.loadOverviewSuccess({ overview })),
          catchError((err: unknown) =>
            of(
              EmployeesActions.loadOverviewFailure({
                error: extractApiError(err, 'Failed to load employee details.').message,
              }),
            ),
          ),
        ),
      ),
    ),
  );

  createEmployee$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeesActions.createEmployee),
      exhaustMap(({ request }) =>
        this.employeesApi.create(request).pipe(
          map((employee) => {
            this.toastService.success(`Employee ${employee.employeeCode} created`);
            return EmployeesActions.createEmployeeSuccess({ employee });
          }),
          catchError((err: unknown) =>
            of(
              EmployeesActions.createEmployeeFailure({
                error: extractApiError(err, 'Failed to save employee.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  updateEmployee$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeesActions.updateEmployee),
      exhaustMap(({ id, request }) =>
        this.employeesApi.update(id, request).pipe(
          map((employee) => {
            this.toastService.success('Employee updated successfully.');
            return EmployeesActions.updateEmployeeSuccess({ employee });
          }),
          catchError((err: unknown) =>
            of(
              EmployeesActions.updateEmployeeFailure({
                error: extractApiError(err, 'Failed to save employee.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  deactivateEmployee$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeesActions.deactivateEmployee),
      exhaustMap(({ id }) =>
        this.employeesApi.deactivate(id).pipe(
          map((message) => {
            this.toastService.success(message || 'Employee deactivated.');
            return EmployeesActions.deactivateEmployeeSuccess();
          }),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to deactivate employee.').message);
            return of(EmployeesActions.deactivateEmployeeFailure());
          }),
        ),
      ),
    ),
  );

  // #endregion
}
