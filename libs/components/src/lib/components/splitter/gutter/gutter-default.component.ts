import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

import { PrizmSplitterOrientation } from '../types';

@Component({
  selector: 'prizm-splitter-gutter-default',
  template: `<div class="slider" #slider></div>`,
  styleUrls: [`./gutter-default.component.less`],
  host: {
    '[class]': 'orientation',
  },
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class PrizmSplitterGutterDefaultComponent {
  @Input() orientation!: PrizmSplitterOrientation;
}
