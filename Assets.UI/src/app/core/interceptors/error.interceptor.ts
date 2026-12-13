import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const toastService = inject(ToastService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const isLoginCall = req.url.includes('/api/auth/login');

        if (error.status === 401 && !isLoginCall) {
          toastService.error('Session expired');
          authService.logout(true);
        } else if (error.status === 403) {
          toastService.error("You don't have permission for this action");
        } else if (error.status === 0) {
          toastService.error('Cannot reach the server');
        }
      }

      return throwError(() => error);
    }),
  );
};
