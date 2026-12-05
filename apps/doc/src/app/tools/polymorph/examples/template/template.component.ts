import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-polymorph-template-example',
  templateUrl: './template.component.html',
  styles: [],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmPolymorpTemplateExampleComponent {
  public context = { a: 1 };
}
