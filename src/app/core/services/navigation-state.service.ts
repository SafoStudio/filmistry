import { Injectable } from '@angular/core';

interface PageState<T = unknown> {
  data: T;
  timestamp: number;
}

const DEFAULT_TTL = 5 * 60 * 1000;
const MAX_ENTRIES = 20;

@Injectable({ providedIn: 'root' })
export class NavigationStateService {
  private readonly cache = new Map<string, PageState>();

  save<T>(url: string, data: T): void {
    this.cache.delete(url);
    this.cache.set(url, { data, timestamp: Date.now() });
    if (this.cache.size > MAX_ENTRIES) {
      this.cache.delete(this.cache.keys().next().value!);
    }
  }

  get<T>(url: string, ttl: number = DEFAULT_TTL): PageState<T> | null {
    const entry = this.cache.get(url);
    if (!entry) return null;
    this.cache.delete(url);
    if (Date.now() - entry.timestamp >= ttl) return null;
    this.cache.set(url, entry);
    return entry as PageState<T>;
  }

  clear(url: string): void {
    this.cache.delete(url);
  }

  clearAll(): void {
    this.cache.clear();
  }
}
