// Derived selectors for authenticated user, token validity, role, and SuperAdmin check.

import { createSelector } from '@ngrx/store';
import { UserRole } from '../../models';
import { authFeature } from './auth.reducer';
import { isExpiryUtcExpired } from './auth.storage';

export const selectCurrentUser = authFeature.selectUser;
export const selectAuthToken = authFeature.selectToken;
export const selectAuthLoading = authFeature.selectLoading;
export const selectAuthError = authFeature.selectError;

export const selectIsLoggedIn = createSelector(
  authFeature.selectToken,
  authFeature.selectUser,
  authFeature.selectExpiresAtUtc,
  (token, user, expiresAtUtc) => Boolean(token && user && !isExpiryUtcExpired(expiresAtUtc)),
);

export const selectValidToken = createSelector(
  authFeature.selectToken,
  authFeature.selectExpiresAtUtc,
  (token, expiresAtUtc) => (token && !isExpiryUtcExpired(expiresAtUtc) ? token : null),
);

export const selectUserRole = createSelector(
  authFeature.selectUser,
  (user): UserRole | null => user?.role ?? null,
);

export const selectIsSuperAdmin = createSelector(
  selectUserRole,
  (role) => role === 'SuperAdmin',
);
