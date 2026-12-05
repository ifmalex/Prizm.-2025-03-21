import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-hint-with-template-example',
  templateUrl: './hint-with-template-example.component.html',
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
export class PrizmHintWithTemplateExampleComponent {}
