import { Component, input, computed } from '@angular/core';
import { MediaType } from '@core/services/media.service';
import { Review } from '@core/models/media-reviews.model';

@Component({
  selector: 'app-reviews-section',
  imports: [],
  templateUrl: './reviews-section.html',
  styleUrl: './reviews-section.scss',
})
export class ReviewsSection {
  id = input.required<string>();
  mediaType = input.required<MediaType>();

  reviews = input.required<Review[] | null>();
  items = computed(() => this.reviews() ?? []);
}
