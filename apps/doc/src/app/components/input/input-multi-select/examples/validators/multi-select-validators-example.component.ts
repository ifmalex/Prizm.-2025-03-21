import { Component, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';

@Component({
  selector: 'prizm-multi-select-validators-example',
  templateUrl: './multi-select-validators-example.component.html',
  styles: [
    `
      .box {
        display: flex;
        gap: 1rem;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmInputMultiSelectValidatorsExampleComponent {
  readonly valueControl = new UntypedFormControl([], [Validators.required]);
  readonly items = [
    'One',
    'Two',
    'Three',
    'Very long text with a lot of characters and spaces and other stuff and things',
  ];
  public setDefaultValue(): void {
    this.valueControl.setValue(null);
  }

  public setRequiredValidator(): void {
    this.valueControl.setValidators([Validators.required]);
  }

  public clearValidator(): void {
    this.valueControl.setValidators([]);
  }
}
