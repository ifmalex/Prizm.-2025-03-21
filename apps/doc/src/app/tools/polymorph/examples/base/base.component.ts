import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-polymorph-base-example',
  templateUrl: './base.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmPolymorphBaseExampleComponent {
  public value = 'СТРОКА';
}
