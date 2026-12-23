import { TMDB_BASE_URL } from './constants';
import { TmdbConfigError, TmdbRequestError } from './errors';

interface CacheEntry {
  data: unknown;
  expires: number;
}

const cache = new Map<string, CacheEntry>();
const pending = new Map<string, Promise<unknown>>();
const DEFAULT_TTL = 60_000;
const MAX_CACHE_SIZE = 500;

export async function tmdbFetch<T>(
  path: string,
  params: Record<string, string | number> = {},
): Promise<T> {
  const token = process.env['TMDB_ACCESS_TOKEN'];
  if (!token) throw new TmdbConfigError('TMDB token not configured');

  const url = new URL(`${TMDB_BASE_URL}${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  url.searchParams.sort();

  const key = url.toString();
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) {
    cache.delete(key);
    cache.set(key, cached);
    return cached.data as T;
  }
  cache.delete(key);

  const existing = pending.get(key);
  if (existing) return existing as Promise<T>;

  const request = (async () => {
    const response = await fetch(key, {
      headers: {
        Authorization: `Bearer ${token}`,
        accept: 'application/json',
      },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new TmdbRequestError(response.status);

    const data: T = await response.json();
    cache.set(key, { data, expires: Date.now() + DEFAULT_TTL });
    if (cache.size > MAX_CACHE_SIZE) {
      cache.delete(cache.keys().next().value!);
    }
    return data;
  })();
  pending.set(key, request);
  try {
    return await request;
  } finally {
    pending.delete(key);
  }
}
