import { Component, inject, computed, input } from '@angular/core';
import { NavigationService } from '@core/services/navigation.service';
import { Collection } from '@core/models/collection.model';
import { MediaCard } from '../../components/media-card/media-card';
import { PageCurl } from '@shared/components/page-curl/page-curl';

@Component({
  selector: 'app-collection-page',
  imports: [MediaCard, PageCurl],
  templateUrl: './collection-page.html',
  styleUrl: './collection-page.scss',
})
export class CollectionPage {
  private navigation = inject(NavigationService);

  id = input.required<string>();

  collection = input.required<Collection | null>();
  error = computed(() => (this.collection() ? null : 'Failed to load collection'));

  closeDetail(): void {
    this.navigation.back(['/movies']);
  }
}
