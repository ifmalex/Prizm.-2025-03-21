import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-polymorph-number-example',
  templateUrl: './number.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmPolymorphNumberExampleComponent {
  public value = 100;
}
