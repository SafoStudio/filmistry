import { Routes } from '@angular/router';
import { resolveHome } from './home.resolver';

export const homeRoutes: Routes = [
  {
    path: '',
    resolve: { home: resolveHome },
    loadComponent: () => import('./pages/home-page/home-page').then((m) => m.HomePage),
  },
];
