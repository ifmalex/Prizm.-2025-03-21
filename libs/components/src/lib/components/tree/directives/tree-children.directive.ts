import { Directive, Input } from '@angular/core';
import { PrizmAbstractTestId, prizmDefaultProp } from '@prizm-ui/core';
import { PrizmHandler } from '../../../types';

@Directive({
    // eslint-disable-next-line @angular-eslint/directive-selector -- Preserve the existing component-scoped public selector.
    selector: 'prizm-tree[childrenHandler]',
    standalone: false
})
export class PrizmTreeChildrenDirective<T> {
  @Input()
  @prizmDefaultProp()
  childrenHandler: PrizmHandler<T, readonly T[]> = PrizmTreeChildrenDirective.defaultHandler;

  public static defaultHandler<G>(item: G): readonly G[] {
    return Array.isArray(item) ? item : [];
  }
}
