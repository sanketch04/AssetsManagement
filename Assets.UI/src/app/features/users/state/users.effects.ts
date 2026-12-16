// Side effects for users: API calls through UsersApi and success/error notifications.

import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of, switchMap } from 'rxjs';
import { UsersApi } from '../../../core/api/users.api';
import { ToastService } from '../../../core/services/toast.service';
import { extractApiError } from '../../../shared/utils/error.util';
import { buildQueryCacheKey } from '../../../shared/utils/query-cache.util';
import { UsersActions } from './users.actions';

@Injectable()
export class UsersEffects {
  // #region Fields

  private readonly actions$ = inject(Actions);
  private readonly usersApi = inject(UsersApi);
  private readonly toastService = inject(ToastService);

  // #endregion

  // #region Effects

  loadUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.loadUsers),
      switchMap(({ query }) => {
        const key = buildQueryCacheKey(query);
        return this.usersApi.getPaged(query).pipe(
          map((paged) =>
            UsersActions.loadUsersSuccess({
              key,
              paged,
              loadedAt: Date.now(),
            }),
          ),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to load users.').message);
            return of(UsersActions.loadUsersFailure({ key }));
          }),
        );
      }),
    ),
  );

  createUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.createUser),
      exhaustMap(({ request }) =>
        this.usersApi.create(request).pipe(
          map((user) => {
            this.toastService.success('Admin user created.');
            return UsersActions.createUserSuccess({ user });
          }),
          catchError((err: unknown) =>
            of(
              UsersActions.createUserFailure({
                error: extractApiError(err, 'Failed to create user.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  updateUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.updateUser),
      exhaustMap(({ id, request }) =>
        this.usersApi.update(id, request).pipe(
          map((user) => {
            this.toastService.success('User updated.');
            return UsersActions.updateUserSuccess({ user });
          }),
          catchError((err: unknown) =>
            of(
              UsersActions.updateUserFailure({
                error: extractApiError(err, 'Failed to update user.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  resetPassword$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.resetPassword),
      exhaustMap(({ id, request }) =>
        this.usersApi.resetPassword(id, request).pipe(
          map((message) => {
            this.toastService.success(message || 'Password reset successfully.');
            return UsersActions.resetPasswordSuccess();
          }),
          catchError((err: unknown) =>
            of(
              UsersActions.resetPasswordFailure({
                error: extractApiError(err, 'Failed to reset password.'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  deactivateUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.deactivateUser),
      exhaustMap(({ id }) =>
        this.usersApi.deactivate(id).pipe(
          map((message) => {
            this.toastService.success(message || 'User deactivated.');
            return UsersActions.deactivateUserSuccess();
          }),
          catchError((err: unknown) => {
            this.toastService.error(extractApiError(err, 'Failed to deactivate user.').message);
            return of(UsersActions.deactivateUserFailure());
          }),
        ),
      ),
    ),
  );

  // #endregion
}
