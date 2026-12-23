import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';
import { PeopleService } from '@core/services/people.service';
import { PersonDetail } from '@core/models/person-detail.model';
import { PersonCredit } from '@core/models/person-credits.model';
import { PersonListItem } from '@core/models/person.model';
import { ExternalIds } from '@core/models/external-ids.model';

export interface PersonDetailResult {
  person: PersonDetail | null;
  externalIds: ExternalIds | null;
  credits: PersonCredit[] | null;
}

export const resolvePeople: ResolveFn<PersonListItem[] | null> = () =>
  inject(PeopleService)
    .getPopular()
    .pipe(
      map((data) => data.results),
      catchError(() => of(null)),
    );

export const resolvePerson: ResolveFn<PersonDetailResult> = (route) => {
  const service = inject(PeopleService);
  const id = route.paramMap.get('id')!;
  return forkJoin({
    person: service.getDetail(id).pipe(catchError(() => of(null))),
    externalIds: service.getExternalIds(id).pipe(catchError(() => of(null))),
    credits: service.getCredits(id).pipe(
      map((data) => data.credits),
      catchError(() => of(null)),
    ),
  });
};
