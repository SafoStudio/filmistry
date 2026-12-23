import {
  Component,
  inject,
  signal,
  input,
  computed,
  effect,
  linkedSignal,
  OnDestroy,
} from '@angular/core';
import { Router } from '@angular/router';
import { MediaService } from '@core/services/media.service';
import { DiscoverService } from '@core/services/discover.service';
import { NavigationStateService } from '@core/services/navigation-state.service';
import { CatalogResult, CatalogState, catalogKey, requestCatalog } from '../../catalog.resolver';
import { Subscription } from 'rxjs';
import { MOVIE_GENRES, TV_GENRES, COUNTRIES } from '@core/constants/genres';
import { MediaCard } from '../../components/media-card/media-card';
import { Pagination } from '@shared/components/pagination/pagination';
import { LoadMoreButton } from '@shared/components/load-more-button/load-more-button';
import { FiltersPanel, FiltersValue } from '@shared/components/filters-panel/filters-panel';

@Component({
  selector: 'app-media-page',
  imports: [MediaCard, Pagination, LoadMoreButton, FiltersPanel],
  templateUrl: './media-page.html',
  styleUrl: './media-page.scss',
})
export class MediaPage implements OnDestroy {
  private mediaService = inject(MediaService);
  private discoverService = inject(DiscoverService);
  private router = inject(Router);
  private navState = inject(NavigationStateService);

  catalog = input.required<CatalogResult>();
  preset = computed(() => this.catalog().query.preset);
  activeMediaType = computed(() => this.catalog().query.mediaType);
  filterSort = computed(() => this.catalog().query.sort);
  filterGenres = computed(() => this.catalog().query.genres);
  filterCountry = computed(() => this.catalog().query.country);
  filterYear = computed(() => this.catalog().query.year);
  filterRating = computed(() => this.catalog().query.rating);

  items = computed(() => this.catalog().state?.items ?? []);
  loadingMore = signal(false);
  error = computed(() =>
    this.catalog().state
      ? null
      : `Failed to load ${this.activeMediaType() === 'movie' ? 'movies' : 'TV shows'}`,
  );
  loadMoreError = signal(false);
  currentPage = computed(() => this.catalog().state?.currentPage ?? this.catalog().query.page);
  totalPages = computed(() => this.catalog().state?.totalPages ?? 1);
  filtersOpen = linkedSignal<CatalogResult, boolean>({
    source: this.catalog,
    computation: (catalog, previous) => catalog.state?.filtersOpen ?? previous?.value ?? true,
  });

  filterTitle = computed<string>(() => {
    const p = this.preset();
    const activeType = this.activeMediaType();

    if (p === 'anime') {
      return activeType === 'tv' ? 'Anime TV' : 'Anime Movies';
    }
    if (p === 'cartoons') {
      return activeType === 'tv' ? 'Cartoon TV' : 'Cartoon Movies';
    }

    const isMovie = activeType === 'movie';
    const baseWord = isMovie ? 'movies' : 'TV shows';
    const genreMap = isMovie ? MOVIE_GENRES : TV_GENRES;

    const genres = this.filterGenres();
    const year = this.filterYear();
    const country = this.filterCountry();

    const parts: string[] = [];

    if (genres) {
      const ids = genres
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n));
      const names = ids.map((id) => genreMap[id]).filter(Boolean);
      if (names.length > 0) parts.push(names.join(', '));
    }

    if (country) {
      const countryName = COUNTRIES[country];
      if (countryName) parts.push(countryName);
    }

    if (year) {
      parts.push(String(year));
    }

    if (parts.length === 0) {
      return `All ${baseWord}`;
    }

    return `${parts.join(' ')} ${baseWord}`;
  });

  canLoadMore = computed(() => !this.error() && this.currentPage() < this.totalPages());
  private loadMoreRequest?: Subscription;

  constructor() {
    effect(() => {
      this.catalog();
      this.loadMoreRequest?.unsubscribe();
      this.loadingMore.set(false);
      this.loadMoreError.set(false);
    });
  }

  ngOnDestroy(): void {
    this.loadMoreRequest?.unsubscribe();
    this.saveFiltersState();
  }

  toggleFilters(): void {
    this.filtersOpen.update((v) => !v);
    this.saveFiltersState();
  }

  closeFilters(): void {
    this.filtersOpen.set(false);
    this.saveFiltersState();
  }

  private saveFiltersState(): void {
    const { key } = this.catalog();
    const cached = this.navState.get<CatalogState>(key);
    if (cached) cached.data.filtersOpen = this.filtersOpen();
  }

  loadMore(): void {
    if (this.loadingMore() || !this.canLoadMore()) return;
    if (this.router.currentNavigation()) return;
    const { query } = this.catalog();
    const nextPage = this.currentPage() + 1;
    this.loadingMore.set(true);
    this.loadMoreError.set(false);
    this.loadMoreRequest = requestCatalog(
      this.mediaService,
      this.discoverService,
      query,
      nextPage,
    ).subscribe({
      next: (response) => {
        if (this.router.currentNavigation()) {
          this.loadingMore.set(false);
          return;
        }
        const existingIds = new Set(this.items().map((item) => item.id));
        const nextQuery = { ...query, page: nextPage };
        this.navState.save<CatalogState>(catalogKey(nextQuery), {
          items: [...this.items(), ...response.results.filter((item) => !existingIds.has(item.id))],
          currentPage: nextPage,
          totalPages: Math.min(500, response.totalPages),
          filtersOpen: this.filtersOpen(),
        });
        void this.router
          .navigate([], {
            queryParams: { page: nextPage, from: query.firstPage },
            queryParamsHandling: 'merge',
            replaceUrl: true,
            scroll: 'manual',
          })
          .then(
            () => this.loadingMore.set(false),
            () => this.loadingMore.set(false),
          );
      },
      error: () => {
        this.loadingMore.set(false);
        this.loadMoreError.set(true);
      },
    });
  }

  onPageChange(page: number): void {
    this.router.navigate([], {
      queryParams: { page, from: null },
      queryParamsHandling: 'merge',
    });
  }

  onFiltersApply(value: FiltersValue): void {
    this.router.navigate([], {
      queryParams: {
        sort: value.sort !== 'popularity.desc' ? value.sort : null,
        genres: value.genres || null,
        year: value.year,
        rating: value.rating,
        from: null,
        page: null,
      },
      queryParamsHandling: 'merge',
    });
  }

  onFiltersReset(): void {
    this.router.navigate([], {
      queryParams: {
        sort: null,
        genres: null,
        country: null,
        language: null,
        year: null,
        rating: null,
        from: null,
        page: null,
      },
      queryParamsHandling: 'merge',
    });
  }
}
