import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserRole } from '../models';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export function roleGuard(...allowedRoles: UserRole[]): CanActivateFn {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const toastService = inject(ToastService);

    const role = authService.role();
    if (role && allowedRoles.includes(role)) {
      return true;
    }

    toastService.error("You don't have permission for this action");
    return router.createUrlTree(['/dashboard']);
  };
}
