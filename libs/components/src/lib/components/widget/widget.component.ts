import { PrizmActionLabelDirective } from '@prizm-ui/i18n';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { PolymorphContent, PolymorphOutletDirective } from '../../directives';
import { PrizmShadowType } from '../../directives/shadow';
import { PrizmAbstractTestId } from '../../abstract/interactive';

import { PrizmCardComponent } from '../card';
import { PrizmThemeModule } from '@prizm-ui/theme';
import { PrizmButtonComponent } from '../button';

@Component({
  selector: 'prizm-widget',
  templateUrl: './widget.component.html',
  styleUrls: ['./widget.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [],
  imports: [
    PrizmCardComponent,
    PrizmThemeModule,
    PolymorphOutletDirective,
    PrizmButtonComponent,
    PrizmActionLabelDirective,
  ],
})
export class PrizmWidgetComponent extends PrizmAbstractTestId {
  @Input() public header: PolymorphContent = '';
  @Input() public title: PolymorphContent = '';
  @Input() public icons: PolymorphContent<{ idx: number }>[] | PolymorphContent = [];
  /** Accessible names keyed by icon name, for actions supplied by the application. */
  @Input() public iconLabels: Readonly<Record<string, string>> = {};
  @Output() public iconClick: EventEmitter<string> = new EventEmitter();
  readonly shadow: PrizmShadowType = 'none';

  override readonly testId_ = 'ui_area--widget';

  get hasLine(): boolean {
    return Array.isArray(this.icons) ? this.icons.length > 0 : false;
  }
}
