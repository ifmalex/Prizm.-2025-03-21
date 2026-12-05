import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-scrollbar-visible-example',
  templateUrl: './scrollbar-visible-example.component.html',
  styles: [
    `
      .box {
        width: 16rem;
        height: 9.75rem;
        border: 1px solid gray;
      }

      .content {
        padding: 0 0.6875rem;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmScrollbarVisibleExampleComponent {}
