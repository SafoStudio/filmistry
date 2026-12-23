import { isPlatformBrowser, Location } from '@angular/common';
import { DestroyRef, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationSkipped,
  NavigationStart,
  Router,
} from '@angular/router';

interface HistoryState {
  filmistryDepth?: number;
}

@Injectable({ providedIn: 'root' })
export class NavigationService {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly pending = signal(false);
  readonly loading = this.pending.asReadonly();

  private depth = 0;
  private returning = false;
  private restoredDepth: number | undefined;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    this.depth = this.readDepth(this.location.getState());
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.restoredDepth =
          event.navigationTrigger === 'popstate' ? this.readDepth(event.restoredState) : undefined;
        clearTimeout(this.timer);
        this.pending.set(false);
        this.timer = setTimeout(() => this.pending.set(true), 180);
      } else if (event instanceof NavigationEnd) {
        const nav = this.router.currentNavigation();
        if (this.restoredDepth !== undefined) {
          this.depth = this.restoredDepth;
        } else if (
          nav?.previousNavigation &&
          !nav.extras.replaceUrl &&
          !nav.extras.skipLocationChange
        ) {
          this.depth++;
        }
        this.location.replaceState(this.location.path(true), '', {
          ...(this.location.getState() as object),
          filmistryDepth: this.depth,
        });
        this.finish();
      } else if (
        event instanceof NavigationCancel ||
        event instanceof NavigationError ||
        event instanceof NavigationSkipped
      ) {
        this.finish();
      }
    });
  }

  back(fallback: string[]): void {
    if (this.returning || this.router.currentNavigation()) return;
    this.returning = true;
    if (this.depth > 0) {
      this.location.back();
    } else {
      void this.router.navigate(fallback, { replaceUrl: true });
    }
  }

  private readDepth(state: unknown): number {
    return (state as HistoryState | null)?.filmistryDepth ?? 0;
  }

  private finish(): void {
    this.returning = false;
    clearTimeout(this.timer);
    this.pending.set(false);
  }
}
