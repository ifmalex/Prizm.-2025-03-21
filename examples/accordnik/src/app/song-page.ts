import { prizmIconsProvideLazyLoader } from '@prizm-ui/icons-loader';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  PrizmAccordionModule,
  PrizmButtonComponent,
  PrizmDialogService,
} from '@prizm-ui/components';
import { SONGS } from './songs';
import { transpose } from './chords';
import { ChordDiagram } from './chord-diagram';
import { Library } from './library';
@Component({
  providers: [prizmIconsProvideLazyLoader()],
  imports: [RouterLink, PrizmButtonComponent, PrizmAccordionModule, ChordDiagram],
  template: `
    @if (song(); as item) {
      <a class="back-link" routerLink="/">← К каталогу</a>
      <section class="song-heading">
        <div class="eyebrow">{{ item.artist }}</div>
        <h1>{{ item.title }}</h1>
        <div class="song-actions">
          <span class="difficulty">{{
            item.difficulty === 'easy' ? 'Для начинающих' : 'Чуть сложнее'
          }}</span
          ><button
            type="button"
            prizmButton
            appearanceType="outline"
            [attr.aria-pressed]="library.favorites().includes(item.id)"
            (click)="library.toggle(item.id)"
          >
            {{ library.favorites().includes(item.id) ? '♥ В избранном' : '♡ В избранное' }}</button
          ><button type="button" prizmButton appearanceType="ghost" (click)="about()">
            Об этой версии
          </button>
        </div>
      </section>
      <section class="transpose-panel" aria-label="Транспонирование">
        <div>
          <span class="eyebrow">ФОРМА АККОМПАНЕМЕНТА</span
          ><strong data-testid="key">{{ key() }}</strong>
        </div>
        <div class="transpose-controls">
          <button
            type="button"
            prizmButton
            appearanceType="outline"
            aria-label="На полтона ниже"
            [disabled]="offset() === -6"
            (click)="offset.update(decrease)"
          >
            −</button
          ><output aria-label="Сдвиг тональности"
            >{{ offset() > 0 ? '+' : '' }}{{ offset() }} полутонов</output
          ><button
            type="button"
            prizmButton
            appearanceType="outline"
            aria-label="На полтона выше"
            [disabled]="offset() === 6"
            (click)="offset.update(increase)"
          >
            +</button
          ><button
            type="button"
            prizmButton
            appearanceType="ghost"
            [disabled]="offset() === 0"
            (click)="offset.set(0)"
          >
            Исходная тональность
          </button>
        </div>
      </section>
      <section aria-labelledby="chords-title">
        <div class="section-heading">
          <h2 id="chords-title">Аккорды</h2>
          <span>Форм: {{ chords().length }}</span>
        </div>
        <div class="chord-grid">
          @for (chord of chords(); track chord) {
            <app-chord-diagram [chord]="chord" />
          }
        </div>
        <p class="diagram-help">
          Струны слева направо: от толстой к тонкой. ○ — открытая струна, × — не играть. Число под
          схемой — первый показанный лад.
        </p>
      </section>
      <section class="practice-notes">
        <prizm-accordion
          ><prizm-accordion-item title="Как пользоваться карточкой" [isExpanded]="true"
            ><ng-template prizmAccordionContent
              ><p>
                Сначала поставь каждый аккорд отдельно и добейся чистого звучания. Затем потренируй
                переходы между удобными формами. Кнопки «−» и «+» меняют все аккорды на полтона.
              </p></ng-template
            ></prizm-accordion-item
          ><prizm-accordion-item [title]="item.source ? 'Версия и источник' : 'Учебная версия'"
            ><ng-template prizmAccordionContent
              ><p>
                Это базовый набор аккордов выбранной учебной версии. Он не содержит порядок
                аккордов, ритм или полный разбор песни. В других аранжировках формы могут
                отличаться.
              </p>
              @if (item.source) {
                <p>
                  <a [href]="item.source" target="_blank" rel="noopener noreferrer"
                    >Открыть источник: {{ item.sourceName }} ↗</a
                  >
                </p>
              } @else {
                <p>
                  Упрощённый учебный пример для практики смены аккордов. Тональность может
                  отличаться от оригинала.
                </p>
              }
              @if (item.id === 'oasis-wonderwall') {
                <p>
                  В исходном исполнении используется каподастр на втором ладу; здесь указаны формы
                  аккордов относительно него.
                </p>
              }
            </ng-template></prizm-accordion-item
          ></prizm-accordion
        >
      </section>
    } @else {
      <section class="empty-state">
        <h1>Песня не найдена</h1>
        <p>Попробуй найти песню по названию или исполнителю.</p>
        <a routerLink="/">Вернуться в каталог</a>
      </section>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SongPage {
  readonly library = inject(Library);
  private readonly params = toSignal(inject(ActivatedRoute).paramMap, { requireSync: true });
  readonly song = computed(() => SONGS.find((item) => item.id === this.params().get('id')));
  readonly offset = signal(0);
  readonly chords = computed(
    () => this.song()?.chords.map((chord) => transpose(chord, this.offset())) ?? [],
  );
  readonly key = computed(() => (this.song() ? transpose(this.song()!.key, this.offset()) : ''));
  readonly decrease = (n: number) => Math.max(-6, n - 1);
  readonly increase = (n: number) => Math.min(6, n + 1);
  private readonly dialog = inject(PrizmDialogService);
  private readonly destroy = inject(DestroyRef);
  constructor() {
    effect(() => {
      this.song();
      this.offset.set(0);
    });
  }
  about(): void {
    this.dialog
      .open(
        'Карточка помогает освоить базовые формы аккордов. Избранное сохраняется только в этом браузере.',
        {
          header: 'Об этой версии',
          footer: null,
          closeWord: 'Понятно',
          backdrop: true,
          closeable: true,
          dismissible: true,
        },
      )
      .pipe(takeUntilDestroyed(this.destroy))
      .subscribe();
  }
}
