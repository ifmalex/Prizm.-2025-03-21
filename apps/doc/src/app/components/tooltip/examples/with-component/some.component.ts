import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-tooltip-some-component',
  template: `
    <div>Header</div>
    <div class="button-box">
      @for (item of items; track item) {
        <button prizmButton>{{ item }}</button>
      }
    </div>
    <div>Footer</div>
  `,
  styles: [
    `
      .button-box {
        display: grid;
        grid-template-rows: 1fr;
        gap: 8px;
        padding: 8px;
      }

      button {
        width: 100%;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmTooltipSomeComponent {
  readonly items = ['Edit', 'Download', 'Rename', 'Edit', 'Download', 'Rename', 'Delete'];
}
