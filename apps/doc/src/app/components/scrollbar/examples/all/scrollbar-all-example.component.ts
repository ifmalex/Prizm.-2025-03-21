import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-scrollbar-all-example',
  templateUrl: './scrollbar-all-example.component.html',
  styles: [
    `
      .box {
        width: 16rem;
        height: 16rem;
        border: 1px solid gray;
      }

      .content {
        padding: 0 0.6875rem;
      }

      p {
        white-space: nowrap;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmScrollbarAllExampleComponent {}
