import { Component, inject, computed, input } from '@angular/core';
import { NavigationService } from '@core/services/navigation.service';
import { TvSeasonDetail } from '@core/models/tv-season.model';
import { PageCurl } from '@shared/components/page-curl/page-curl';

@Component({
  selector: 'app-tv-season-page',
  imports: [PageCurl],
  templateUrl: './tv-season-page.html',
  styleUrl: './tv-season-page.scss',
})
export class TvSeasonPage {
  private navigation = inject(NavigationService);

  id = input.required<string>();
  seasonNumber = input.required<string>();

  season = input.required<TvSeasonDetail | null>();
  error = computed(() => (this.season() ? null : 'Failed to load season'));

  closeDetail(): void {
    this.navigation.back(['/tv', this.id()]);
  }
}
