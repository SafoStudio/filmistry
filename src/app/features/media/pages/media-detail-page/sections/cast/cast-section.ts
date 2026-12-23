import { Component, input, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MediaType } from '@core/services/media.service';
import { CastMember } from '@core/models/media-credits.model';
import { CarouselComponent } from '@shared/components/carousel/carousel';

@Component({
  selector: 'app-cast-section',
  imports: [RouterLink, CarouselComponent],
  templateUrl: './cast-section.html',
  styleUrl: './cast-section.scss',
})
export class CastSection {
  id = input.required<string>();
  mediaType = input.required<MediaType>();

  cast = input.required<CastMember[] | null>();
  items = computed(() => this.cast() ?? []);
}
