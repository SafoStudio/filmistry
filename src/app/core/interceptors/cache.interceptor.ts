import { isPlatformBrowser } from '@angular/common';
import { HttpEvent, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { PLATFORM_ID, inject } from '@angular/core';
import { Observable, defer, finalize, of, shareReplay, tap } from 'rxjs';

interface CacheEntry {
  response: HttpResponse<unknown>;
  expires: number;
}

const cache = new Map<string, CacheEntry>();
const pending = new Map<string, Observable<HttpEvent<unknown>>>();
const DEFAULT_TTL = 5 * 60 * 1000;
const MAX_ENTRIES = 100;

export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  // SSR uses Angular's transfer cache and the shared public TMDB cache on the server.
  if (
    !isPlatformBrowser(inject(PLATFORM_ID)) ||
    req.method !== 'GET' ||
    !req.url.startsWith('/api/') ||
    req.headers.has('Authorization') ||
    req.headers.has('X-Skip-Cache') ||
    req.withCredentials ||
    req.reportProgress
  ) {
    return next(req);
  }

  const key = req.urlWithParams;
  return defer(() => {
    const cached = cache.get(key);
    if (cached && cached.expires > Date.now()) {
      cache.delete(key);
      cache.set(key, cached);
      return of(cached.response.clone());
    }
    cache.delete(key);

    const existing = pending.get(key);
    if (existing) return existing;

    const request$ = next(req).pipe(
      tap((event) => {
        if (!(event instanceof HttpResponse) || pending.get(key) !== request$) return;
        cache.set(key, { response: event.clone(), expires: Date.now() + DEFAULT_TTL });
        if (cache.size > MAX_ENTRIES) {
          cache.delete(cache.keys().next().value!);
        }
      }),
      finalize(() => {
        if (pending.get(key) === request$) pending.delete(key);
      }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
    pending.set(key, request$);
    return request$;
  });
};

export function clearHttpCache(): void {
  cache.clear();
  pending.clear();
}

export function clearHttpCacheEntry(url: string): void {
  cache.delete(url);
  pending.delete(url);
}
