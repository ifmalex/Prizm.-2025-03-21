import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-tooltip-base-example',
  templateUrl: './tooltip-base-example.component.html',
  styles: [
    `
      .box {
        display: flex;
        gap: 1rem;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmTooltipBaseExampleComponent {}
