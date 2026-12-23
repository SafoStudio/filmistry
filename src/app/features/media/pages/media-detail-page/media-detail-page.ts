import {
  Component,
  inject,
  signal,
  effect,
  computed,
  input,
  viewChild,
  ElementRef,
  afterRenderEffect,
  OnDestroy,
  HostListener,
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RouterOutlet, Router, NavigationEnd, RouterLink, ActivatedRoute } from '@angular/router';
import { NavigationService } from '@core/services/navigation.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { MediaType } from '@core/services/media.service';
import { MediaDetailResult } from '../../media.resolvers';
import { RatingBar } from '@features/media/components/rating-bar/rating-bar';
import { Icon } from '@shared/components/icon/icon';
import { PageCurl } from '@shared/components/page-curl/page-curl';
import { TicketFrame } from '@shared/components/ticket-frame/ticket-frame';
import { RecommendationsSection } from './sections/recommendations/recommendations';
import { SeasonsSection } from '@features/media/pages/media-detail-page/sections/seasons/seasons';
import { ExternalLinks } from '@shared/components/external-links/external-links';

type DetailSection = 'cast' | 'gallery' | 'reviews' | null;

@Component({
  selector: 'app-media-detail-page',
  imports: [
    RouterOutlet,
    RatingBar,
    Icon,
    PageCurl,
    TicketFrame,
    RecommendationsSection,
    RouterLink,
    SeasonsSection,
    ExternalLinks,
  ],
  templateUrl: './media-detail-page.html',
  styleUrl: './media-detail-page.scss',
})
export class MediaDetailPage implements OnDestroy {
  private sanitizer = inject(DomSanitizer);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private navigation = inject(NavigationService);

  id = input.required<string>();
  mediaType = input.required<MediaType>();

  detail = input.required<MediaDetailResult>();
  item = computed(() => this.detail().item);
  error = computed(() =>
    this.item()
      ? null
      : `Failed to load ${this.mediaType() === 'movie' ? 'movie' : 'TV show'} details`,
  );
  isTrailerOpen = signal(false);
  externalIds = computed(() => this.detail().externalIds);

  isOverviewExpanded = signal(false);
  isOverviewOverflowing = signal(false);

  overviewRef = viewChild<ElementRef<HTMLParagraphElement>>('overview');
  posterColRef = viewChild<ElementRef<HTMLDivElement>>('posterCol');
  infoHeaderRef = viewChild<ElementRef<HTMLDivElement>>('infoHeader');
  cardRef = viewChild<ElementRef<HTMLDivElement>>('cardRef');

  private resizeObserver: ResizeObserver | null = null;

  hasTrailer = computed<boolean>(() => !!this.item()?.trailerKey);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  activeSection = computed<DetailSection>(() => {
    this.url();
    const section = this.route.firstChild?.snapshot.routeConfig?.path;
    return section === 'cast' || section === 'gallery' || section === 'reviews' ? section : null;
  });

  trailerUrl = computed<SafeResourceUrl | null>(() => {
    const key = this.item()?.trailerKey;
    if (!key) return null;
    return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${key}`);
  });

  private readonly basePath = computed<string>(() =>
    this.mediaType() === 'movie' ? '/movies' : '/tv',
  );

  constructor() {
    effect(() => {
      this.id();
      this.mediaType();
      this.isOverviewExpanded.set(false);
      this.isTrailerOpen.set(false);
    });

    effect(() => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = this.isTrailerOpen() ? 'hidden' : '';
      }
    });

    afterRenderEffect(() => {
      const overview = this.overviewRef();
      if (overview) {
        this.checkOverviewOverflow();
      }
    });

    afterRenderEffect(() => {
      this.setupResizeObserver();
    });
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    if (typeof document !== 'undefined') document.body.style.overflow = '';
  }

  @HostListener('document:keydown.escape')
  handleEscape(): void {
    if (this.isTrailerOpen()) {
      this.closeTrailer();
    }
  }

  toggleSection(section: Exclude<DetailSection, null>): void {
    const commands =
      this.activeSection() === section ? [{ outlets: { primary: null } }] : [section];
    this.router.navigate(commands, {
      relativeTo: this.route,
      replaceUrl: true,
      scroll: 'manual',
    });
  }

  openTrailer(): void {
    if (this.trailerUrl()) {
      this.isTrailerOpen.set(true);
    }
  }

  closeTrailer(): void {
    this.isTrailerOpen.set(false);
  }

  closeDetail(): void {
    this.navigation.back([this.basePath()]);
  }

  private setupResizeObserver(): void {
    if (typeof ResizeObserver === 'undefined') return;

    const card = this.cardRef()?.nativeElement;
    if (!card) return;

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }

    this.resizeObserver = new ResizeObserver(() => {
      this.checkOverviewOverflow();
    });
    this.resizeObserver.observe(card);
  }

  checkOverviewOverflow(): void {
    const overview = this.overviewRef()?.nativeElement;
    if (!overview) return;

    if (this.isOverviewExpanded()) {
      overview.style.maxHeight = `${overview.scrollHeight}px`;
      this.isOverviewOverflowing.set(true);
      return;
    }

    overview.style.maxHeight = 'none';
    const overviewHeight = overview.scrollHeight;

    const posterCol = this.posterColRef()?.nativeElement;
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;

    let targetHeight = 140;

    if (isDesktop && posterCol && posterCol.offsetHeight > 100) {
      const infoHeader = this.infoHeaderRef()?.nativeElement;
      const headerHeight = infoHeader ? infoHeader.offsetHeight : 140;
      targetHeight = Math.max(150, Math.min(260, posterCol.offsetHeight - headerHeight - 60));
    }

    if (overviewHeight > targetHeight + 15) {
      overview.style.maxHeight = `${targetHeight}px`;
      this.isOverviewOverflowing.set(true);
    } else {
      overview.style.maxHeight = 'none';
      this.isOverviewOverflowing.set(false);
    }
  }

  toggleOverview(): void {
    this.isOverviewExpanded.update((v) => !v);
  }
}
