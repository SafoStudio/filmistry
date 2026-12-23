import { Component, computed, effect, inject, input, signal, DestroyRef } from '@angular/core';
import { MediaImage } from '@core/models/media-images.model';
import { Icon } from '@shared/components/icon/icon';
import { LightboxService } from './lightbox/lightbox.service';

@Component({
  selector: 'app-gallery-section',
  imports: [Icon],
  templateUrl: './gallery-section.html',
  styleUrl: './gallery-section.scss',
})
export class GallerySection {
  private lightbox = inject(LightboxService);

  gallery = input.required<MediaImage[] | null>();
  images = computed(() => this.gallery() ?? []);
  currentSlide = signal(0);

  totalSlides = computed(() => this.images().length);
  counter = computed(() => `${this.currentSlide() + 1} of ${this.totalSlides()}`);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.lightbox.close());
    effect(() => {
      this.gallery();
      this.lightbox.close();
      this.currentSlide.set(0);
    });
  }

  next(): void {
    const len = this.totalSlides();
    if (len === 0) return;
    this.currentSlide.update((i) => (i === len - 1 ? 0 : i + 1));
  }

  prev(): void {
    const len = this.totalSlides();
    if (len === 0) return;
    this.currentSlide.update((i) => (i === 0 ? len - 1 : i - 1));
  }

  goTo(index: number): void {
    const len = this.totalSlides();
    if (len === 0) return;
    this.currentSlide.set(index);
  }

  openLightbox(): void {
    if (this.totalSlides() === 0) return;
    this.lightbox.open({
      paths: this.images().map((img) => img.path),
      startIndex: this.currentSlide(),
    });
  }
}
