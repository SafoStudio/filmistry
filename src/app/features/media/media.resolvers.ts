import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';
import { MediaService, MediaType } from '@core/services/media.service';
import { CollectionService } from '@core/services/collection.service';
import { MediaDetail } from '@core/models/media-detail.model';
import { ExternalIds } from '@core/models/external-ids.model';
import { Collection } from '@core/models/collection.model';
import { TvSeasonDetail } from '@core/models/tv-season.model';
import { CastMember } from '@core/models/media-credits.model';
import { MediaImage } from '@core/models/media-images.model';
import { Review } from '@core/models/media-reviews.model';

export interface MediaDetailResult {
  item: MediaDetail | null;
  externalIds: ExternalIds | null;
}

export const resolveMediaDetail: ResolveFn<MediaDetailResult> = (route) => {
  const service = inject(MediaService);
  const id = route.paramMap.get('id')!;
  const type: MediaType = route.data['mediaType'];
  return forkJoin({
    item: service.getDetail(type, id).pipe(catchError(() => of(null))),
    externalIds: service.getExternalIds(type, id).pipe(catchError(() => of(null))),
  });
};

export const resolveCollection: ResolveFn<Collection | null> = (route) =>
  inject(CollectionService)
    .getCollection(Number(route.paramMap.get('id')))
    .pipe(catchError(() => of(null)));

export const resolveSeason: ResolveFn<TvSeasonDetail | null> = (route) =>
  inject(MediaService)
    .getSeasonDetail(route.paramMap.get('id')!, Number(route.paramMap.get('seasonNumber')))
    .pipe(catchError(() => of(null)));

export const resolveCast: ResolveFn<CastMember[] | null> = (route) =>
  inject(MediaService)
    .getCredits(route.parent!.data['mediaType'], route.parent!.paramMap.get('id')!)
    .pipe(
      map((data) => data.cast),
      catchError(() => of(null)),
    );

export const resolveGallery: ResolveFn<MediaImage[] | null> = (route) =>
  inject(MediaService)
    .getImages(route.parent!.data['mediaType'], route.parent!.paramMap.get('id')!)
    .pipe(
      map((data) => data.backdrops),
      catchError(() => of(null)),
    );

export const resolveReviews: ResolveFn<Review[] | null> = (route) =>
  inject(MediaService)
    .getReviews(route.parent!.data['mediaType'], route.parent!.paramMap.get('id')!)
    .pipe(
      map((data) => data.reviews),
      catchError(() => of(null)),
    );
