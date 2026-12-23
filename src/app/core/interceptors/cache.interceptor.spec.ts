import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors, HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { cacheInterceptor, clearHttpCache } from './cache.interceptor';

describe('HTTP cache', () => {
  beforeEach(() => clearHttpCache());

  function setup(platform: string) {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([cacheInterceptor])),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });
    return { http: TestBed.inject(HttpClient), requests: TestBed.inject(HttpTestingController) };
  }

  it('shares concurrent requests and serves completed responses from cache', () => {
    const { http, requests } = setup('browser');
    const values: unknown[] = [];
    http.get('/api/movies/1').subscribe((value) => values.push(value));
    http.get('/api/movies/1').subscribe((value) => values.push(value));
    requests.expectOne('/api/movies/1').flush({ id: 1 });
    http.get('/api/movies/1').subscribe((value) => values.push(value));
    requests.expectNone('/api/movies/1');
    expect(values).toEqual([{ id: 1 }, { id: 1 }, { id: 1 }]);
    requests.verify();
  });

  it('cancels abandoned requests and allows a retry', () => {
    const { http, requests } = setup('browser');
    const subscription = http.get('/api/movies/2').subscribe();
    const first = requests.expectOne('/api/movies/2');
    subscription.unsubscribe();
    expect(first.cancelled).toBe(true);
    http.get('/api/movies/2').subscribe();
    requests.expectOne('/api/movies/2').flush({ id: 2 });
    requests.verify();
  });

  it('keeps the browser cache out of SSR requests', () => {
    const { http, requests } = setup('server');
    http.get('/api/movies/3').subscribe();
    requests.expectOne('/api/movies/3').flush({ id: 3 });
    http.get('/api/movies/3').subscribe();
    requests.expectOne('/api/movies/3').flush({ id: 3 });
    requests.verify();
  });
});
