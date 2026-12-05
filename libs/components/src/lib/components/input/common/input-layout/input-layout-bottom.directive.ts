import { Directive, TemplateRef, ViewContainerRef } from '@angular/core';

@Directive({
    selector: 'ng-template[prizmInputLayoutBottom]',
    standalone: false
})
export class PrizmInputLayoutBottomDirective {
  constructor(
    public readonly templateRef: TemplateRef<unknown>,
    public readonly view: ViewContainerRef
  ) {}

  ngOnDestroy() {
    this.view.clear();
  }
}
