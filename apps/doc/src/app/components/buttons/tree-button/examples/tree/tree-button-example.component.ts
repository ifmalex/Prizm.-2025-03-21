import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-tree-buttons-example',
  styles: [
    `
      .box {
        margin-bottom: 2rem;

        .title {
          margin-bottom: 0.5rem;
        }

        .content {
          display: flex;
          gap: 1rem;
        }
      }
    `,
  ],
  templateUrl: './tree-button-example.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmTreeButtonsExampleComponent {}
