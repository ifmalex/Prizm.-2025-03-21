import { PrizmActionLabelDirective } from '@prizm-ui/i18n';
import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { IndicatorStatus } from '../../../indicator/indicator.models';

import { PrizmButtonComponent } from '../../../button';
import { PrizmHintDirective } from '../../../../directives';
import { PrizmIconsFullRegistry } from '@prizm-ui/icons/core';
import { prizmIconsBell } from '@prizm-ui/icons/full/source';

@Component({
  selector: 'prizm-header-module-btn',
  templateUrl: './prizm-header-module-btn.component.html',
  styleUrls: ['./prizm-header-module-btn.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PrizmButtonComponent, PrizmHintDirective, PrizmActionLabelDirective],
})
export class PrizmHeaderModuleBtnComponent {
  @Input() public icon = 'bell';
  @Input() public alertsCount = 0;
  @Input() public title = '';
  @Input() public status: IndicatorStatus = 'info';

  private readonly iconsFullRegistry = inject(PrizmIconsFullRegistry);

  constructor() {
    this.iconsFullRegistry.registerIcons(prizmIconsBell);
  }
}
