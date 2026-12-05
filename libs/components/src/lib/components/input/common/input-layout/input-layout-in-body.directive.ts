import { Directive, TemplateRef, ViewContainerRef } from '@angular/core';

@Directive({
    selector: 'ng-template[prizmInputLayoutInBody]',
    standalone: false
})
export class PrizmInputLayoutInBodyDirective {
  constructor(
    public readonly templateRef: TemplateRef<unknown>,
    public readonly view: ViewContainerRef
  ) {}

  ngOnDestroy() {
    this.view.clear();
  }
}
