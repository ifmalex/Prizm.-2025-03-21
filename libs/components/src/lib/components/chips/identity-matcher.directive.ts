import { Directive } from '@angular/core';
import { PrizmIdentityMatcherDirective } from '@prizm-ui/helpers';

@Directive({
  standalone: true,
  // eslint-disable-next-line @angular-eslint/directive-selector -- Preserve the public input adapter scoped to prizm-chips.
  selector: 'prizm-chips[identityMatcher]',
  hostDirectives: [
    {
      directive: PrizmIdentityMatcherDirective,
      inputs: ['identityMatcher'],
    },
  ],
})
export class PrizmChipsIdentityMatcherDirective {}
