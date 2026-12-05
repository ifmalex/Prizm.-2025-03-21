import { Component, ChangeDetectionStrategy } from '@angular/core';
import { prizmCronHRToString } from '@prizm-ui/components';

@Component({
  selector: 'prizm-cron-base-example',
  templateUrl: './cron-base-example.component.html',
  styles: [
    `
      .box {
        color: var(--prizm-text-icon-secondary);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmCronBaseExampleComponent {
  protected readonly prizmCronHRToString = prizmCronHRToString;
}
