import './button-with-counter-example.component.doc-metadata.generated';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { PrizmButtonComponent, PrizmCounterDirective } from '@prizm-ui/components';

@Component({
  selector: 'prizm-button-with-counter-example',
  templateUrl: './button-with-counter-example.component.html',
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
  imports: [PrizmButtonComponent, PrizmCounterDirective],
})
export class PrizmButtonWithCounterExampleComponent {
  public readonly count = 10;
}
