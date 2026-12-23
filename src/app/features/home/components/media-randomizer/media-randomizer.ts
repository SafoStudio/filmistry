import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TrendingItem } from '@core/models/trending.model';

@Component({
  selector: 'app-media-randomizer',
  imports: [RouterLink],
  templateUrl: './media-randomizer.html',
  styleUrl: './media-randomizer.scss',
})
export class MediaRandomizer {
  randomItem = input.required<TrendingItem | null>();

  detailLink = computed(() => {
    const item = this.randomItem();
    if (!item) return '/';
    return item.mediaType === 'movie' ? `/movies/${item.id}` : `/tv/${item.id}`;
  });
}
