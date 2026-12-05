import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-tooltip-with-custom-context-example',
  templateUrl: './tooltip-with-custom-context-example.component.html',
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
export class PrizmTooltipWithCustomContextExampleComponent {}
