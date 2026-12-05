import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-listing-item-chips-example',
  templateUrl: './listing-item-chips-example.component.html',
  styles: [
    `
      .container {
        display: flex;
        flex-direction: column;
        gap: 24px;
        padding: 16px;
        background-color: var(--prizm-background-fill-secondary);
      }

      prizm-listing-item {
        max-width: 300px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmListingItemChipsExampleComponent {}
