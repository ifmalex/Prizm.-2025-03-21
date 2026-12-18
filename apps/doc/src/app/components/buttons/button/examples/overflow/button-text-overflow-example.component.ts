import './button-text-overflow-example.component.doc-metadata.generated';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { PrizmButtonComponent, PrizmHintOnOverflowDirective } from '@prizm-ui/components';

@Component({
  selector: 'prizm-button-text-overflow-example',
  templateUrl: './button-text-overflow-example.component.html',
  styles: [
    `
      .container {
        display: flex;
        align-items: center;
        gap: 20px;

        [prizmButton] {
          max-width: 120px;
        }

        .ellipsis {
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [PrizmButtonComponent, PrizmHintOnOverflowDirective],
})
export class PrizmButtonTextOverflowExampleComponent {}
