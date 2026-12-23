import { Component, computed, input } from '@angular/core';
import { PersonListItem } from '@core/models/person.model';
import { PersonCard } from '../../components/person-card/person-card';

@Component({
  selector: 'app-people-page',
  imports: [PersonCard],
  templateUrl: './people-page.html',
  styleUrl: './people-page.scss',
})
export class PeoplePage {
  people = input.required<PersonListItem[] | null>();
  error = computed(() => (this.people() === null ? 'Failed to load people' : null));
}
