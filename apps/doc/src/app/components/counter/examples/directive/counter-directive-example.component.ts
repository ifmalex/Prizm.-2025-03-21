import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-counter-directive-example',
  templateUrl: './counter-directive-example.component.html',
  styles: [
    `
      .container {
        display: flex;
        align-items: center;
        gap: 20px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmCounterDirectiveExampleComponent {
  public readonly count = 10;
}
