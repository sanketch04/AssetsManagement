import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthApi } from '../api/auth.api';
import { AuthResponseDto, CurrentUserDto, LoginRequestDto, UserRole } from '../models';
import { parseUtc } from '../../shared/utils/date.util';

const TOKEN_KEY = 'assets_auth_token';
const EXPIRES_KEY = 'assets_auth_expires_utc';
const USER_KEY = 'assets_auth_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // #region Fields

  private readonly authApi = inject(AuthApi);
  private readonly router = inject(Router);

  private readonly _currentUser = signal<CurrentUserDto | null>(this.loadStoredUser());
  private readonly _token = signal<string | null>(this.loadValidToken());

  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoggedIn = computed(() => {
    const token = this._token();
    const user = this._currentUser();
    return Boolean(token && user && !this.isStoredTokenExpired());
  });
  readonly role = computed<UserRole | null>(() => this._currentUser()?.role ?? null);
  readonly isSuperAdmin = computed(() => this.role() === 'SuperAdmin');

  // #endregion

  // #region Constructor

  constructor() {
    // Clear partial or expired session state on startup.
    if (!this.isLoggedIn()) {
      this.clearStorage();
    }
  }

  // #endregion

  // #region Public Methods

  login(request: LoginRequestDto): Observable<AuthResponseDto> {
    return this.authApi.login(request).pipe(tap((response) => this.persistSession(response)));
  }

  refreshMe(): Observable<CurrentUserDto> {
    return this.authApi.me().pipe(
      tap((user) => {
        this._currentUser.set(user);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      }),
    );
  }

  logout(redirectToLogin = true): void {
    this.clearStorage();
    this._token.set(null);
    this._currentUser.set(null);

    if (redirectToLogin) {
      void this.router.navigate(['/login']);
    }
  }

  getToken(): string | null {
    if (this.isStoredTokenExpired()) {
      return null;
    }
    return this._token();
  }

  // #endregion

  // #region Private Methods

  private persistSession(response: AuthResponseDto): void {
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(EXPIRES_KEY, response.expiresAtUtc);
    localStorage.setItem(USER_KEY, JSON.stringify(response.user));
    this._token.set(response.token);
    this._currentUser.set(response.user);
  }

  private clearStorage(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EXPIRES_KEY);
    localStorage.removeItem(USER_KEY);
  }

  private loadValidToken(): string | null {
    if (this.isStoredTokenExpired()) {
      return null;
    }
    return localStorage.getItem(TOKEN_KEY);
  }

  private loadStoredUser(): CurrentUserDto | null {
    if (this.isStoredTokenExpired()) {
      return null;
    }
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as CurrentUserDto;
    } catch {
      return null;
    }
  }

  private isStoredTokenExpired(): boolean {
    const token = localStorage.getItem(TOKEN_KEY);
    const expiresRaw = localStorage.getItem(EXPIRES_KEY);
    if (!token || !expiresRaw) {
      return true;
    }
    const expiresAt = parseUtc(expiresRaw);
    if (!expiresAt) {
      return true;
    }
    return expiresAt.getTime() <= Date.now();
  }

  // #endregion
}
