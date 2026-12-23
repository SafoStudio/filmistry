import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { catchError, from, map, mergeMap, of, tap, toArray } from 'rxjs';
import { MediaService, MediaType } from '@core/services/media.service';
import { DiscoverService } from '@core/services/discover.service';
import { NavigationStateService } from '@core/services/navigation-state.service';
import { DiscoverSortBy } from '@core/models/discover.model';
import { Media } from '@core/models/media.model';

export type Preset = 'anime' | 'cartoons' | null;

export function readCatalogQuery(route: ActivatedRouteSnapshot) {
  const params = route.queryParamMap;
  const preset = (route.data['preset'] as Preset) ?? null;
  const mediaType: MediaType = preset
    ? params.get('type') === 'tv'
      ? 'tv'
      : 'movie'
    : route.data['mediaType'];
  const page = Math.max(1, Math.min(500, Math.trunc(Number(params.get('page')) || 1)));
  const firstPage = Math.max(1, Math.min(page, Math.trunc(Number(params.get('from')) || page)));
  return {
    preset,
    mediaType,
    page,
    firstPage,
    sort: (params.get('sort') || 'popularity.desc') as DiscoverSortBy,
    genres: params.get('genres') || '',
    country: preset ? '' : params.get('country') || '',
    language: params.get('language') || '',
    year: params.get('year') ? Number(params.get('year')) || null : null,
    rating:
      params.get('rating') !== null && Number.isFinite(Number(params.get('rating')))
        ? Number(params.get('rating'))
        : null,
  };
}

export type CatalogQuery = ReturnType<typeof readCatalogQuery>;

export interface CatalogState {
  items: Media[];
  totalPages: number;
  currentPage: number;
  filtersOpen?: boolean;
}

export interface CatalogResult {
  query: CatalogQuery;
  key: string;
  state: CatalogState | null;
}

export function requestCatalog(
  media: MediaService,
  discover: DiscoverService,
  query: CatalogQuery,
  page: number,
) {
  const { mediaType, preset, sort, genres, country, language, year, rating } = query;
  if (
    !preset &&
    sort === 'popularity.desc' &&
    !genres &&
    !country &&
    !language &&
    !year &&
    rating === null
  ) {
    return media.getList(mediaType, page);
  }
  const params = {
    page,
    sort,
    genres: [preset ? '16' : '', genres].filter(Boolean).join(','),
    country: country || undefined,
    language: preset === 'anime' ? 'ja' : language || undefined,
    year: year ?? undefined,
    rating: rating ?? undefined,
  };
  return mediaType === 'movie' ? discover.discoverMovies(params) : discover.discoverTv(params);
}

export function catalogKey(query: CatalogQuery): string {
  return JSON.stringify(query);
}

export const resolveCatalog: ResolveFn<CatalogResult> = (route) => {
  const media = inject(MediaService);
  const discover = inject(DiscoverService);
  const navigation = inject(NavigationStateService);
  const query = readCatalogQuery(route);
  const key = catalogKey(query);
  const cached = navigation.get<CatalogState>(key);
  if (cached) return { query, key, state: cached.data };

  const pages = Array.from(
    { length: query.page - query.firstPage + 1 },
    (_, index) => query.firstPage + index,
  );
  return from(pages).pipe(
    mergeMap(
      (page) => requestCatalog(media, discover, query, page).pipe(map((data) => ({ page, data }))),
      4,
    ),
    toArray(),
    map((responses): CatalogResult => {
      responses.sort((a, b) => a.page - b.page);
      const items = new Map<number, Media>();
      for (const { data } of responses) {
        for (const item of data.results) items.set(item.id, item);
      }
      return {
        query,
        key,
        state: {
          items: [...items.values()],
          totalPages: Math.min(500, responses[responses.length - 1].data.totalPages),
          currentPage: query.page,
        },
      };
    }),
    tap((result) => navigation.save(key, result.state)),
    catchError(() => of({ query, key, state: null })),
  );
};
