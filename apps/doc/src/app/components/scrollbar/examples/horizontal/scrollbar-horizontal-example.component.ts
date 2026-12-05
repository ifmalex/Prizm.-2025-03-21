import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-scrollbar-horizontal-example',
  templateUrl: './scrollbar-horizontal-example.component.html',
  styles: [
    `
      .box {
        width: 16rem;
        height: 16rem;
        border: 1px solid gray;
      }

      .line {
        padding: 0 0.6875rem;
        white-space: nowrap;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmScrollbarHorizontalExampleComponent {}
