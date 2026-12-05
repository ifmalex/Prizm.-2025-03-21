import { Directive } from '@angular/core';
import { PrizmStringifyDirective } from '@prizm-ui/helpers';

@Directive({
  standalone: true,
  // eslint-disable-next-line @angular-eslint/directive-selector -- Preserve the public input adapter scoped to prizm-chips.
  selector: 'prizm-chips[stringify]',
  hostDirectives: [
    {
      directive: PrizmStringifyDirective,
      inputs: ['stringify'],
    },
  ],
})
export class PrizmChipsStringifyDirective {}
