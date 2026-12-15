// LocalStorage persistence and expiry helpers for authenticated user sessions.

import { CurrentUserDto } from '../../models';
import { parseUtc } from '../../../shared/utils/date.util';

const TOKEN_KEY = 'assets_auth_token';
const EXPIRES_KEY = 'assets_auth_expires_utc';
const USER_KEY = 'assets_auth_user';

export interface StoredAuthSession {
  token: string | null;
  expiresAtUtc: string | null;
  user: CurrentUserDto | null;
}

export function isExpiryUtcExpired(expiresAtUtc: string | null): boolean {
  if (!expiresAtUtc) {
    return true;
  }
  const expiresAt = parseUtc(expiresAtUtc);
  if (!expiresAt) {
    return true;
  }
  return expiresAt.getTime() <= Date.now();
}

export function loadAuthSessionFromStorage(): StoredAuthSession {
  const token = localStorage.getItem(TOKEN_KEY);
  const expiresAtUtc = localStorage.getItem(EXPIRES_KEY);
  const rawUser = localStorage.getItem(USER_KEY);

  if (!token || !expiresAtUtc || !rawUser || isExpiryUtcExpired(expiresAtUtc)) {
    clearAuthStorage();
    return { token: null, expiresAtUtc: null, user: null };
  }

  try {
    const user = JSON.parse(rawUser) as CurrentUserDto;
    return { token, expiresAtUtc, user };
  } catch {
    clearAuthStorage();
    return { token: null, expiresAtUtc: null, user: null };
  }
}

export function persistAuthSession(token: string, expiresAtUtc: string, user: CurrentUserDto): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(EXPIRES_KEY, expiresAtUtc);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function persistAuthUser(user: CurrentUserDto): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthStorage(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(EXPIRES_KEY);
  localStorage.removeItem(USER_KEY);
}
