import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { SearchService } from '@core/services/search.service';
import { SearchResponse } from '@core/models/search.model';

export type SearchTab = 'media' | 'movie' | 'tv' | 'person';

export interface SearchPageResult {
  query: string;
  tab: SearchTab;
  page: number;
  data: SearchResponse | null;
}

export const resolveSearch: ResolveFn<SearchPageResult> = (route) => {
  const service = inject(SearchService);
  const query = route.queryParamMap.get('q')?.trim() ?? '';
  const page = Math.max(1, Math.min(500, Math.trunc(Number(route.queryParamMap.get('page')) || 1)));
  const value = route.queryParamMap.get('tab');
  const tab: SearchTab =
    value === 'movie' || value === 'tv' || value === 'person' ? value : 'media';
  if (query.length < 2) return { query, page, tab, data: { results: [], page, totalPages: 0 } };

  const request$ =
    tab === 'movie'
      ? service.searchMovie(query, page)
      : tab === 'tv'
        ? service.searchTv(query, page)
        : tab === 'person'
          ? service.searchPerson(query, page)
          : service.searchMulti(query, page);

  return request$.pipe(
    map((data) => ({
      query,
      page,
      tab,
      data: {
        ...data,
        totalPages: Math.min(500, data.totalPages),
        results:
          tab === 'media' ? data.results.filter((r) => r.mediaType !== 'person') : data.results,
      },
    })),
    catchError(() => of({ query, page, tab, data: null })),
  );
};
