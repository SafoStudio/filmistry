import { inject, TransferState, makeStateKey } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';
import { MediaService } from '@core/services/media.service';
import { TrendingItem } from '@core/models/trending.model';

export interface HomeResult {
  featured: TrendingItem | null;
  trailers: TrendingItem[];
}

export const resolveHome: ResolveFn<HomeResult> = () => {
  const service = inject(MediaService);
  const transfer = inject(TransferState);
  const key = makeStateKey<string>('home-featured');
  return forkJoin({
    trending: service.getTrending().pipe(
      map((data) => data.results),
      catchError(() => of([])),
    ),
    trailers: service.getTrendingMoviesDay().pipe(
      map((data) => data.results),
      catchError(() => of([])),
    ),
  }).pipe(
    map(({ trending, trailers }) => {
      const saved = transfer.get(key, '');
      const featured =
        trending.find((item) => `${item.mediaType}:${item.id}` === saved) ??
        trending[Math.floor(Math.random() * trending.length)] ??
        null;
      if (featured) transfer.set(key, `${featured.mediaType}:${featured.id}`);
      return { featured, trailers };
    }),
  );
};
