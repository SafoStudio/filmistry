import { Component, input, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PersonCredit } from '@core/models/person-credits.model';
import { CarouselComponent } from '@shared/components/carousel/carousel';

@Component({
  selector: 'app-credits-section',
  imports: [RouterLink, CarouselComponent],
  templateUrl: './credits-section.html',
  styleUrl: './credits-section.scss',
})
export class CreditsSection {
  credits = input.required<PersonCredit[] | null>();
  items = computed(() => this.credits() ?? []);

  detailLink(credit: PersonCredit): string[] {
    return credit.mediaType === 'movie'
      ? ['/movies', String(credit.id)]
      : ['/tv', String(credit.id)];
  }
}
