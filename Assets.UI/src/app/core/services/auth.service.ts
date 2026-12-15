import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { LoginRequestDto } from '../models';
import { AuthActions } from '../state/auth/auth.actions';
import {
  selectCurrentUser,
  selectIsLoggedIn,
  selectIsSuperAdmin,
  selectUserRole,
  selectValidToken,
} from '../state/auth/auth.selectors';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // #region Fields

  private readonly store = inject(Store);
  private readonly validToken = this.store.selectSignal(selectValidToken);

  readonly currentUser = this.store.selectSignal(selectCurrentUser);
  readonly isLoggedIn = this.store.selectSignal(selectIsLoggedIn);
  readonly role = this.store.selectSignal(selectUserRole);
  readonly isSuperAdmin = this.store.selectSignal(selectIsSuperAdmin);

  // #endregion

  // #region Public Methods

  login(request: LoginRequestDto): void {
    this.store.dispatch(AuthActions.login({ request }));
  }

  refreshMe(): void {
    this.store.dispatch(AuthActions.refreshMe());
  }

  logout(redirectToLogin = true): void {
    this.store.dispatch(AuthActions.logout({ redirectToLogin }));
  }

  getToken(): string | null {
    return this.validToken();
  }

  // #endregion
}
