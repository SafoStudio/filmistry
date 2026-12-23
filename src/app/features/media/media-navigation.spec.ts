import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  provideRouter,
  Router,
  withComponentInputBinding,
  withRouterConfig,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { cacheInterceptor, clearHttpCache } from '@core/interceptors/cache.interceptor';
import { MediaPage } from './pages/media-page/media-page';
import { MediaDetailPage } from './pages/media-detail-page/media-detail-page';
import { MediaDetail } from '@core/models/media-detail.model';
import { routes } from '../../app.routes';

const item = (id: number) => ({ id, title: `Movie ${id}`, posterUrl: null });
const detail: MediaDetail = {
  ...item(1),
  overview: '',
  backdropUrl: null,
  releaseYear: '2025',
  runtime: 100,
  voteAverage: 8,
  genres: [],
  trailerKey: null,
  recommendations: [],
  belongsToCollection: null,
  seasons: [],
};

// Poll using expectOne so a request is removed only after it exists.
async function request(http: HttpTestingController, path: string, page?: string) {
  return vi.waitFor(() =>
    http.expectOne(
      (req) => req.url === path && (page === undefined || req.params.get('page') === page),
    ),
  );
}

describe('media navigation', () => {
  beforeEach(() => {
    clearHttpCache();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          routes,
          withComponentInputBinding(),
          withRouterConfig({ paramsInheritanceStrategy: 'always' }),
        ),
        provideHttpClient(withInterceptors([cacheInterceptor])),
        provideHttpClientTesting(),
      ],
    });
  });

  it('retains the current catalogue until detail is ready and restores loaded pages', async () => {
    const harness = await RouterTestingHarness.create();
    const http = TestBed.inject(HttpTestingController);
    const router = TestBed.inject(Router);
    const initial = harness.navigateByUrl('/movies', MediaPage);
    (await request(http, '/api/movies/popular', '1')).flush({
      page: 1,
      totalPages: 3,
      results: [item(1)],
    });
    const catalogue = await initial;
    catalogue.loadMore();
    (await request(http, '/api/movies/popular', '2')).flush({
      page: 2,
      totalPages: 3,
      results: [item(2)],
    });
    await vi.waitFor(() => expect(router.url).toBe('/movies?page=2&from=1'));
    harness.detectChanges();
    expect(catalogue.items().map((entry) => entry.id)).toEqual([1, 2]);

    const opening = harness.navigateByUrl('/movies/1', MediaDetailPage);
    const primary = await request(http, '/api/movies/1');
    const external = await request(http, '/api/movies/1/external_ids');
    expect(harness.routeNativeElement?.textContent).toContain('Movie 2');
    primary.flush(detail);
    external.flush(null);
    const page = await opening;
    expect(page.item()?.id).toBe(1);

    page.toggleSection('cast');
    (await request(http, '/api/movies/1/credits')).flush({ cast: [] });
    await vi.waitFor(() => expect(router.url).toBe('/movies/1/cast'));
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Actors');
    page.toggleSection('cast');
    await vi.waitFor(() => expect(router.url).toBe('/movies/1'));
    const restored = await harness.navigateByUrl('/movies?page=2&from=1', MediaPage);
    expect(restored.items().map((entry) => entry.id)).toEqual([1, 2]);
    http.verify();
  });

  it('uses language in catalogue state keys', async () => {
    const harness = await RouterTestingHarness.create();
    const http = TestBed.inject(HttpTestingController);
    const first = harness.navigateByUrl('/movies?language=fr', MediaPage);
    (await request(http, '/api/discover/movie')).flush({
      page: 1,
      totalPages: 1,
      results: [item(1)],
    });
    await first;
    const next = harness.navigateByUrl('/movies?language=ja', MediaPage);
    (await request(http, '/api/discover/movie')).flush({
      page: 1,
      totalPages: 1,
      results: [item(2)],
    });
    expect((await next).items()[0].id).toBe(2);
    const restored = await harness.navigateByUrl('/movies?language=fr', MediaPage);
    expect(restored.items()[0].id).toBe(1);
    http.verify();
  });

  it('cancels a superseded filter request and keeps the newest results', async () => {
    const harness = await RouterTestingHarness.create();
    const http = TestBed.inject(HttpTestingController);
    const router = TestBed.inject(Router);
    const initial = harness.navigateByUrl('/anime?type=movie', MediaPage);
    (await request(http, '/api/discover/movie')).flush({
      page: 1,
      totalPages: 1,
      results: [item(1)],
    });
    const catalogue = await initial;

    const first = router.navigateByUrl('/anime?type=movie&year=2025');
    const obsolete = await request(http, '/api/discover/movie');
    const second = router.navigateByUrl('/anime?type=tv');
    const latest = await request(http, '/api/discover/tv');
    expect(obsolete.cancelled).toBe(true);
    expect(catalogue.items()[0].id).toBe(1);
    latest.flush({ page: 1, totalPages: 1, results: [item(2)] });
    expect(await first).toBe(false);
    expect(await second).toBe(true);
    harness.detectChanges();
    expect(catalogue.activeMediaType()).toBe('tv');
    expect(catalogue.items()[0].id).toBe(2);
    http.verify();
  });
});
