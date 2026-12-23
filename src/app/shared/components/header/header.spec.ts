import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Header } from './header';

describe('Header search', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('replaces navigation with the inline search and restores it when closed', async () => {
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const header = root.querySelector('.header')!;
    expect(root.querySelector('.header__logo-image')).toBeTruthy();
    fixture.componentInstance.onMenuEnter('movies');
    fixture.detectChanges();

    root.querySelector<HTMLButtonElement>('.search__toggle')!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(header.classList.contains('header--search-open')).toBe(true);
    expect(fixture.componentInstance.activeMegaMenu()).toBeNull();
    expect(root.querySelector('.search__input')).toBeTruthy();
    expect(root.querySelector('.search__panel')).toBeNull();

    root.querySelector<HTMLButtonElement>('.search__clear')!.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(header.classList.contains('header--search-open')).toBe(false);
    expect(root.querySelector('.search__input')).toBeNull();
    expect(root.querySelector('.search__toggle')).toBeTruthy();
  });

  it('restores navigation when Escape is pressed', async () => {
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    root.querySelector<HTMLButtonElement>('.search__toggle')!.click();
    fixture.detectChanges();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.componentInstance.searchOpen()).toBe(false);
    expect(root.querySelector('.search__toggle')).toBeTruthy();
  });
});
