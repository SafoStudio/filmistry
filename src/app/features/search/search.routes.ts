import { Routes } from '@angular/router';
import { resolveSearch } from './search.resolver';

export const searchRoutes: Routes = [
  {
    path: '',
    resolve: { search: resolveSearch },
    runGuardsAndResolvers: 'pathParamsOrQueryParamsChange',
    loadComponent: () => import('./pages/search-page/search-page').then((m) => m.SearchPage),
  },
];
