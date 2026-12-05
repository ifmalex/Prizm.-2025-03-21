import { Component, ChangeDetectionStrategy } from '@angular/core';
import { PrizmPolymorphSubComponentExampleComponent } from './sub-component';
import { PolymorphComponent } from '@prizm-ui/components';

@Component({
  selector: 'prizm-polymorph-component-example',
  templateUrl: './component.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmPolymorphComponentExampleComponent {
  public component = new PolymorphComponent(PrizmPolymorphSubComponentExampleComponent);
  public context = { a: 1 };
}
