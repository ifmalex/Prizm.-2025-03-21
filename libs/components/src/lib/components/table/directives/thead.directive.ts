import { Directive, inject } from '@angular/core';
import { WA_INTERSECTION_ROOT_MARGIN, IntersectionObserverService } from '@ng-web-apis/intersection-observer';
import { PrizmTestIdDirective } from '@prizm-ui/helpers';

@Directive({
    selector: `thead[prizmThead]`,
    providers: [
        IntersectionObserverService,
        {
            provide: WA_INTERSECTION_ROOT_MARGIN,
            useValue: `0px 10000px 10000px 10000px`,
        },
    ],
    hostDirectives: [
        {
            directive: PrizmTestIdDirective,
            inputs: ['testId'],
        },
    ],
    standalone: false
})
export class PrizmTheadDirective {
  private readonly testIdDirective = inject(PrizmTestIdDirective, { host: true });

  constructor() {
    this.testIdDirective.generateMainTestId = 'ui_table_head';
  }
}
