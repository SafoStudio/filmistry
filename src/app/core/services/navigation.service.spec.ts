import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NavigationService } from './navigation.service';

@Component({ template: 'Page' })
class Page {}

describe('navigation history', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'catalogue', component: Page },
          { path: 'detail', component: Page },
          { path: 'cast', component: Page },
        ]),
      ],
    }),
  );

  it('returns to the previous screen after replacing a detail subroute', async () => {
    const navigation = TestBed.inject(NavigationService);
    const location = TestBed.inject(Location);
    const router = TestBed.inject(Router);
    router.setUpLocationChangeListener();
    await RouterTestingHarness.create('/catalogue');
    expect(location.getState()).toMatchObject({ filmistryDepth: 0 });
    await router.navigateByUrl('/detail');
    await router.navigateByUrl('/cast', { replaceUrl: true });
    expect(location.getState()).toMatchObject({ filmistryDepth: 1 });
    navigation.back(['/catalogue']);
    await vi.waitFor(() => expect(router.url).toBe('/catalogue'));
    expect(location.getState()).toMatchObject({ filmistryDepth: 0 });
  });

  it('uses the fallback on a direct detail link', async () => {
    const navigation = TestBed.inject(NavigationService);
    const router = TestBed.inject(Router);
    await RouterTestingHarness.create('/detail');
    await router.navigateByUrl('/cast', { replaceUrl: true });
    const location = TestBed.inject(Location);
    const back = vi.spyOn(location, 'back');
    navigation.back(['/catalogue']);
    await vi.waitFor(() => expect(router.url).toBe('/catalogue'));
    expect(back).not.toHaveBeenCalled();
  });
});
