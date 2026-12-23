import { Routes } from '@angular/router';
import { resolveCatalog } from './catalog.resolver';
import {
  resolveMediaDetail,
  resolveCast,
  resolveGallery,
  resolveReviews,
  resolveCollection,
  resolveSeason,
} from './media.resolvers';

const mediaChildren: Routes = [
  {
    path: 'cast',
    resolve: { cast: resolveCast },
    loadComponent: () =>
      import('./pages/media-detail-page/sections/cast/cast-section').then((m) => m.CastSection),
  },
  {
    path: 'gallery',
    resolve: { gallery: resolveGallery },
    loadComponent: () =>
      import('./pages/media-detail-page/sections/gallery/gallery-section').then(
        (m) => m.GallerySection,
      ),
  },
  {
    path: 'reviews',
    resolve: { reviews: resolveReviews },
    loadComponent: () =>
      import('./pages/media-detail-page/sections/reviews/reviews-section').then(
        (m) => m.ReviewsSection,
      ),
  },
];

export const movieRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    resolve: { catalog: resolveCatalog },
    runGuardsAndResolvers: 'pathParamsOrQueryParamsChange',
    loadComponent: () => import('./pages/media-page/media-page').then((m) => m.MediaPage),
    data: { mediaType: 'movie' },
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/media-detail-page/media-detail-page').then((m) => m.MediaDetailPage),
    data: { mediaType: 'movie' },
    resolve: { detail: resolveMediaDetail },
    children: mediaChildren,
  },
];

export const tvRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    resolve: { catalog: resolveCatalog },
    runGuardsAndResolvers: 'pathParamsOrQueryParamsChange',
    loadComponent: () => import('./pages/media-page/media-page').then((m) => m.MediaPage),
    data: { mediaType: 'tv' },
  },
  {
    path: ':id/season/:seasonNumber',
    resolve: { season: resolveSeason },
    loadComponent: () =>
      import('./pages/tv-season-page/tv-season-page').then((m) => m.TvSeasonPage),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/media-detail-page/media-detail-page').then((m) => m.MediaDetailPage),
    data: { mediaType: 'tv' },
    resolve: { detail: resolveMediaDetail },
    children: mediaChildren,
  },
];

export const animeRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    resolve: { catalog: resolveCatalog },
    runGuardsAndResolvers: 'pathParamsOrQueryParamsChange',
    loadComponent: () => import('./pages/media-page/media-page').then((m) => m.MediaPage),
    data: { mediaType: 'movie', preset: 'anime' },
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/media-detail-page/media-detail-page').then((m) => m.MediaDetailPage),
    data: { mediaType: 'tv' },
    resolve: { detail: resolveMediaDetail },
    children: mediaChildren,
  },
];

export const cartoonsRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    resolve: { catalog: resolveCatalog },
    runGuardsAndResolvers: 'pathParamsOrQueryParamsChange',
    loadComponent: () => import('./pages/media-page/media-page').then((m) => m.MediaPage),
    data: { mediaType: 'movie', preset: 'cartoons' },
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/media-detail-page/media-detail-page').then((m) => m.MediaDetailPage),
    data: { mediaType: 'movie' },
    resolve: { detail: resolveMediaDetail },
    children: mediaChildren,
  },
];

export const collectionRoutes: Routes = [
  {
    path: ':id',
    resolve: { collection: resolveCollection },
    loadComponent: () =>
      import('./pages/collection-page/collection-page').then((m) => m.CollectionPage),
  },
];
