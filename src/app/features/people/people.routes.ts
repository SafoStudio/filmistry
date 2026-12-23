import { Routes } from '@angular/router';
import { resolvePeople, resolvePerson } from './people.resolvers';

export const peopleRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    resolve: { people: resolvePeople },
    loadComponent: () => import('./pages/people-page/people-page').then((m) => m.PeoplePage),
  },
  {
    path: ':id',
    resolve: { detail: resolvePerson },
    loadComponent: () =>
      import('./pages/person-detail-page/person-detail-page').then((m) => m.PersonDetailPage),
  },
];
