import { Directive, HostBinding, Input } from '@angular/core';
import { PrizmShadowType, PrizmShadowValue } from './models';
import { prizmGetShadow } from './shadow.util';

@Directive({
  selector: '[prizmShadow]',
  standalone: true,
})
export class PrizmShadowDirective {
  @Input('prizmShadow')
  type!: PrizmShadowType;

  @HostBinding('style.box-shadow')
  protected get boxShadow(): PrizmShadowValue {
    return prizmGetShadow(this.type);
  }
}
