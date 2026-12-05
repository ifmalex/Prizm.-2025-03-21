import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-confirm-popup-base-example',
  templateUrl: './confirm-popup-base-example.component.html',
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
export class PrizmConfirmPopupBaseExampleComponent {}
