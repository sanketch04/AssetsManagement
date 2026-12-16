export const CACHE_STALE_MS = 60_000;

export interface CachedEntry<T> {
  data: T;
  loadedAt: number;
}

export function buildQueryCacheKey(query: object): string {
  const normalized = Object.entries(query as Record<string, unknown>)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify(normalized);
}

export function isCacheStale(loadedAt: number, maxAgeMs = CACHE_STALE_MS): boolean {
  return Date.now() - loadedAt > maxAgeMs;
}
