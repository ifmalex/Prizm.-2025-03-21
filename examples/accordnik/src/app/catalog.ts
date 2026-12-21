import { prizmIconsProvideLazyLoader } from '@prizm-ui/icons-loader';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, startWith } from 'rxjs';
import {
  PrizmButtonComponent,
  PrizmCheckboxComponent,
  PrizmInputTextModule,
} from '@prizm-ui/components';
import { findSongs, SONGS } from './songs';
import { Library } from './library';
@Component({
  providers: [prizmIconsProvideLazyLoader()],
  imports: [
    ReactiveFormsModule,
    RouterLink,
    PrizmButtonComponent,
    PrizmCheckboxComponent,
    PrizmInputTextModule,
  ],
  template: `
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">МУЗЫКА БЛИЖЕ, ЧЕМ КАЖЕТСЯ</span>
        <h1>
          {{ onlyFavorites ? 'Твои любимые.' : 'Любимая песня.' }}<br /><em>{{
            onlyFavorites ? 'Всегда под рукой.' : 'Твои аккорды.'
          }}</em>
        </h1>
        <p>
          Найди песню, посмотри аккорды и возьми гитару.<br />Для вечера, который хочется сыграть.
        </p>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="record">
          <div class="record-label">PLAY<br /><span>something</span><br />GOOD</div>
        </div>
        <span class="art-tag">↗ меньше скролла, больше музыки</span>
      </div>
    </section>
    <section aria-label="Поиск и фильтры" class="search-panel">
      <div class="search-row">
        <prizm-input-layout label="Песня или исполнитель"
          ><input
            prizmInput
            aria-label="Песня или исполнитель"
            [formControl]="query"
            placeholder="Например, Кино или Wonderwall" /></prizm-input-layout
        ><button
          type="button"
          prizmButton
          appearanceType="outline"
          [disabled]="!query.value"
          (click)="query.reset('')"
        >
          Сбросить поиск
        </button>
      </div>
      <div class="filter-row">
        <prizm-checkbox [formControl]="easy">Только простые аккорды</prizm-checkbox
        ><span>Песен — {{ total }} · Исполнителей — {{ artists }}</span>
      </div>
    </section>
    <section class="results" aria-labelledby="results-title">
      <div class="section-heading">
        <h2 id="results-title">{{ onlyFavorites ? 'Избранное' : 'Песни для твоей гитары' }}</h2>
        <span role="status" aria-live="polite">Найдено: {{ songs().length }}</span>
      </div>
      <div class="song-grid">
        @for (song of songs(); track song.id) {
          <article class="song-card">
            <a
              [class]="'cover ' + song.color"
              [routerLink]="['/song', song.id]"
              [attr.aria-label]="'Открыть: ' + song.title"
              ><span class="cover-artist">{{ song.artist }}</span
              ><span class="cover-record" aria-hidden="true"></span
              ><span class="cover-number">АККОРДЫ · {{ song.chords.length }}</span></a
            >
            <div class="card-body">
              <div class="card-title">
                <div>
                  <a [routerLink]="['/song', song.id]"
                    ><h3>{{ song.title }}</h3></a
                  >
                  <p>{{ song.artist }}</p>
                </div>
                <button
                  type="button"
                  prizmButton
                  appearanceType="ghost"
                  size="s"
                  [attr.aria-label]="
                    (library.favorites().includes(song.id)
                      ? 'Убрать из избранного: '
                      : 'В избранное: ') + song.title
                  "
                  [attr.aria-pressed]="library.favorites().includes(song.id)"
                  (click)="library.toggle(song.id)"
                >
                  {{ library.favorites().includes(song.id) ? '♥' : '♡' }}
                </button>
              </div>
              <div class="card-meta">
                <span class="difficulty" [class.medium]="song.difficulty === 'medium'">{{
                  song.difficulty === 'easy' ? 'Для начинающих' : 'Чуть сложнее'
                }}</span
                ><span>{{ song.key }}</span>
              </div>
            </div>
          </article>
        } @empty {
          <div class="empty-state">
            <span aria-hidden="true">♬</span>
            <h3>{{ onlyFavorites ? 'Здесь будут любимые песни' : 'Пока ничего не нашлось' }}</h3>
            <p>
              {{
                onlyFavorites
                  ? 'Добавь песню в избранное, нажав на сердечко в каталоге.'
                  : 'Попробуй имя исполнителя или сбрось фильтры.'
              }}
            </p>
            <button type="button" prizmButton (click)="reset()">
              {{ onlyFavorites ? 'Открыть каталог' : 'Сбросить фильтры' }}
            </button>
          </div>
        }
      </div>
    </section>
    <aside class="catalog-note">
      Небольшой каталог для обкатки приложения. В карточках — базовые наборы аккордов выбранных
      версий; для части песен есть ссылки на разборы.
    </aside>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Catalog {
  readonly total = SONGS.length;
  readonly artists = new Set(SONGS.map((song) => song.artist)).size;
  readonly library = inject(Library);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly onlyFavorites = this.route.snapshot.data['favorites'] === true;
  readonly query = new FormControl(this.route.snapshot.queryParamMap.get('q') ?? '', {
    nonNullable: true,
  });
  readonly easy = new FormControl(false, { nonNullable: true });
  private readonly text = toSignal(this.query.valueChanges.pipe(startWith(this.query.value)), {
    requireSync: true,
  });
  private readonly simple = toSignal(this.easy.valueChanges.pipe(startWith(false)), {
    requireSync: true,
  });
  readonly songs = computed(() =>
    findSongs(this.text(), this.library.favorites(), this.onlyFavorites, this.simple()),
  );
  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const q = params.get('q') ?? '';
      if (q !== this.query.value) this.query.setValue(q);
    });
    this.query.valueChanges
      .pipe(debounceTime(150), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe((q) => {
        if (q === (this.route.snapshot.queryParamMap.get('q') ?? '')) return;
        void this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { q: q || null },
          replaceUrl: true,
        });
      });
  }
  reset(): void {
    this.query.reset('');
    this.easy.reset(false);
    if (this.onlyFavorites) void this.router.navigate(['/']);
  }
}
