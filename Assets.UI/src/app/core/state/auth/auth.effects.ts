// Side effects for auth: login API, localStorage sync, toasts, and route navigation.

import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of, switchMap, tap } from 'rxjs';
import { extractApiError } from '../../../shared/utils/error.util';
import { AuthApi } from '../../api/auth.api';
import { ToastService } from '../../services/toast.service';
import { AuthActions } from './auth.actions';
import { clearAuthStorage, persistAuthSession, persistAuthUser } from './auth.storage';

@Injectable()
export class AuthEffects {
  // #region Fields

  private readonly actions$ = inject(Actions);
  private readonly authApi = inject(AuthApi);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  // #endregion

  // #region Effects

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      exhaustMap(({ request }) =>
        this.authApi.login(request).pipe(
          map((response) => AuthActions.loginSuccess({ response })),
          catchError((err: unknown) =>
            of(AuthActions.loginFailure({ error: extractApiError(err, 'Invalid email or password.') })),
          ),
        ),
      ),
    ),
  );

  loginSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess),
        tap(({ response }) => {
          persistAuthSession(response.token, response.expiresAtUtc, response.user);
          this.toastService.success('Signed in successfully');
          void this.router.navigate(['/dashboard']);
        }),
      ),
    { dispatch: false },
  );

  refreshMe$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.refreshMe),
      switchMap(() =>
        this.authApi.me().pipe(
          map((user) => AuthActions.refreshMeSuccess({ user })),
          catchError(() => of(AuthActions.refreshMeFailure())),
        ),
      ),
    ),
  );

  refreshMeSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.refreshMeSuccess),
        tap(({ user }) => persistAuthUser(user)),
      ),
    { dispatch: false },
  );

  logout$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logout),
        tap(({ redirectToLogin }) => {
          clearAuthStorage();
          if (redirectToLogin) {
            void this.router.navigate(['/login']);
          }
        }),
      ),
    { dispatch: false },
  );

  // #endregion
}
