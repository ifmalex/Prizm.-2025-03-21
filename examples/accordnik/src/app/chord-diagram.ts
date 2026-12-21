import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { fingering } from './chords';
@Component({
  selector: 'app-chord-diagram',
  template: `
    <figure class="chord-card">
      <figcaption>{{ chord() }}</figcaption>
      <svg viewBox="0 0 145 185" role="img" [attr.aria-label]="description()">
        <title>{{ description() }}</title>
        @for (x of strings; track x) {
          <line [attr.x1]="x" y1="40" [attr.x2]="x" y2="150" class="string-line" />
        }
        @for (y of frets; track y) {
          <line x1="23" [attr.y1]="y" x2="123" [attr.y2]="y" class="fret-line" />
        }
        @if (start() === 1) {
          <line x1="23" y1="40" x2="123" y2="40" class="nut-line" />
        }
        @for (point of dots(); track point.x) {
          <circle [attr.cx]="point.x" [attr.cy]="point.y" r="7" class="finger-dot" />
        }
        @for (value of positions(); track $index) {
          @if (value === 0 || value === null) {
            <text [attr.x]="strings[$index]" y="27" text-anchor="middle" class="string-mark">
              {{ value === null ? '×' : '○' }}
            </text>
          }
        }
        @for (label of labels; track $index) {
          <text [attr.x]="strings[$index]" y="175" text-anchor="middle" class="string-label">
            {{ label }}
          </text>
        }</svg
      ><small>{{ start() }} лад · {{ start() > 1 ? 'подвижная форма' : 'первая позиция' }}</small>
    </figure>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChordDiagram {
  readonly chord = input.required<string>();
  readonly strings = [23, 43, 63, 83, 103, 123];
  readonly frets = [40, 62, 84, 106, 128, 150];
  readonly labels = ['E', 'A', 'D', 'G', 'B', 'e'];
  readonly positions = computed(() => fingering(this.chord()));
  readonly start = computed(() => {
    const positive = this.positions().filter((v): v is number => v !== null && v > 0);
    return Math.max(...positive) <= 5 ? 1 : Math.min(...positive);
  });
  readonly dots = computed(() =>
    this.positions().flatMap((value, i) =>
      value !== null && value > 0
        ? [{ x: this.strings[i]!, y: 51 + (value - this.start()) * 22 }]
        : [],
    ),
  );
  readonly description = computed(
    () =>
      `Аппликатура ${this.chord()}, от шестой струны к первой: ${this.positions()
        .map((p) => (p === null ? 'не играть' : p === 0 ? 'открытая' : p + ' лад'))
        .join(', ')}`,
  );
}
