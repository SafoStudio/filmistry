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
} from '@angular/core';
import { NavigationService } from '@core/services/navigation.service';
import { RouterLink } from '@angular/router';
import { PersonCredit } from '@core/models/person-credits.model';
import { PageCurl } from '@shared/components/page-curl/page-curl';
import { Icon } from '@shared/components/icon/icon';
import { CreditsSection } from './sections/credits-section/credits-section';
import { ExternalLinks } from '@shared/components/external-links/external-links';

import { PersonDetailResult } from '../../people.resolvers';

@Component({
  selector: 'app-person-detail-page',
  imports: [PageCurl, Icon, CreditsSection, ExternalLinks, RouterLink],
  templateUrl: './person-detail-page.html',
  styleUrl: './person-detail-page.scss',
})
export class PersonDetailPage implements OnDestroy {
  private navigation = inject(NavigationService);

  id = input.required<string>();

  detail = input.required<PersonDetailResult>();
  person = computed(() => this.detail().person);
  error = computed(() => (this.person() ? null : 'Failed to load person details'));
  isBioExpanded = signal(false);
  isBioOverflowing = signal(false);
  externalIds = computed(() => this.detail().externalIds);
  topCredits = computed(() =>
    (this.detail().credits ?? []).filter((credit) => !!credit.posterUrl).slice(0, 5),
  );

  bioRef = viewChild<ElementRef<HTMLParagraphElement>>('bio');
  leftColRef = viewChild<ElementRef<HTMLDivElement>>('leftCol');

  private resizeObserver: ResizeObserver | null = null;

  constructor() {
    effect(() => {
      this.id();
      this.isBioExpanded.set(false);
    });

    afterRenderEffect(() => {
      const bio = this.bioRef();
      const leftCol = this.leftColRef();
      if (bio && leftCol) {
        this.checkBioOverflow();
      }
    });

    afterRenderEffect(() => {
      this.setupResizeObserver();
    });
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  private setupResizeObserver(): void {
    if (typeof ResizeObserver === 'undefined') return;

    const leftCol = this.leftColRef()?.nativeElement;
    if (!leftCol) return;

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }

    this.resizeObserver = new ResizeObserver(() => {
      this.checkBioOverflow();
    });
    this.resizeObserver.observe(leftCol);
  }

  checkBioOverflow(): void {
    const bio = this.bioRef()?.nativeElement;
    const leftCol = this.leftColRef()?.nativeElement;
    if (!bio || !leftCol) return;

    if (this.isBioExpanded()) {
      bio.style.maxHeight = 'none';
      this.isBioOverflowing.set(true);
      return;
    }

    const leftHeight = leftCol.offsetHeight;
    bio.style.maxHeight = 'none';
    const bioHeight = bio.scrollHeight;

    if (bioHeight > leftHeight) {
      bio.style.maxHeight = `${leftHeight}px`;
      this.isBioOverflowing.set(true);
    } else {
      bio.style.maxHeight = 'none';
      this.isBioOverflowing.set(false);
    }
  }

  toggleBio(): void {
    this.isBioExpanded.update((v) => !v);
  }

  creditLink(credit: PersonCredit): string[] {
    return credit.mediaType === 'movie'
      ? ['/movies', String(credit.id)]
      : ['/tv', String(credit.id)];
  }

  closeDetail(): void {
    this.navigation.back(['/people']);
  }
}
