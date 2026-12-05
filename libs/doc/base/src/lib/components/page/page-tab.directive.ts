import { Directive, Inject, Input, TemplateRef } from '@angular/core';

@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: `[prizmDocPageTab]`,
  standalone: false,
})
export class PrizmDocPageTabConnectorDirective {
  @Input()
  prizmDocPageTab?: string | '';

  constructor(@Inject(TemplateRef) readonly template: TemplateRef<Record<string, unknown>>) {}
}
