import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { PrizmThemeService } from '@prizm-ui/theme';
import { SONGS } from './songs';
const KEY = 'accordnik.preferences.v1';

@Injectable({ providedIn: 'root' })
export class Library {
  private readonly themeService = inject(PrizmThemeService);
  readonly favorites = signal<readonly string[]>([]);
  readonly theme = signal<'light' | 'dark'>('light');
  readonly storageAvailable = signal(true);
  readonly count = computed(() => this.favorites().length);
  constructor() {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (saved && typeof saved === 'object') {
        const data = saved as Record<string, unknown>;
        if (Array.isArray(data['favorites']))
          this.favorites.set([
            ...new Set(
              data['favorites'].filter(
                (id): id is string =>
                  typeof id === 'string' && SONGS.some((song) => song.id === id),
              ),
            ),
          ]);
        if (data['theme'] === 'dark') this.theme.set('dark');
      }
    } catch {
      this.storageAvailable.set(false);
    }
    effect(() => {
      this.themeService.update(this.theme());
      try {
        localStorage.setItem(
          KEY,
          JSON.stringify({ favorites: this.favorites(), theme: this.theme() }),
        );
        this.storageAvailable.set(true);
      } catch {
        this.storageAvailable.set(false);
      }
    });
  }
  toggle(id: string): void {
    if (!SONGS.some((song) => song.id === id)) return;
    this.favorites.update((ids) =>
      ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
    );
  }
  toggleTheme(): void {
    this.theme.update((theme) => (theme === 'light' ? 'dark' : 'light'));
  }
}
