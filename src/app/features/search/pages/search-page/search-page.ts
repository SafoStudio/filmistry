import { Component, inject, computed, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SearchResult } from '@core/models/search.model';
import { Pagination } from '@shared/components/pagination/pagination';
import { SearchPageResult, SearchTab } from '../../search.resolver';
import { MediaCard } from '@features/media/components/media-card/media-card';

@Component({
  selector: 'app-search-page',
  imports: [RouterLink, Pagination, MediaCard],
  templateUrl: './search-page.html',
  styleUrl: './search-page.scss',
})
export class SearchPage {
  private router = inject(Router);
  search = input.required<SearchPageResult>();
  query = computed(() => this.search().query);
  tab = computed(() => this.search().tab);
  results = computed(() => this.search().data?.results ?? []);
  currentPage = computed(() => this.search().page);
  totalPages = computed(() => this.search().data?.totalPages ?? 0);
  error = computed(() => (this.search().data ? null : 'Search failed'));

  setTab(tab: SearchTab): void {
    this.router.navigate([], {
      queryParams: { tab, page: 1 },
      queryParamsHandling: 'merge',
    });
  }

  onPageChange(page: number): void {
    this.router.navigate([], {
      queryParams: { page },
      queryParamsHandling: 'merge',
    });
  }

  resultLink(result: SearchResult): string[] {
    if (result.mediaType === 'movie') return ['/movies', String(result.id)];
    if (result.mediaType === 'tv') return ['/tv', String(result.id)];
    return ['/people', String(result.id)];
  }
}
