import './input-chips-outer-example.component.doc-metadata.generated';
import { Component, ChangeDetectionStrategy, ViewChild } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { PrizmChipsComponent } from '@prizm-ui/components';

@Component({
    selector: 'prizm-input-chips-outer-example',
    templateUrl: './input-chips-outer-example.component.html',
    styleUrls: ['./input-chips-outer-example.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class InputChipsOuterExampleComponent {
  public deletable = true;
  public requiredInputControl = new UntypedFormControl('');
  public chipsControl = new UntypedFormControl(['Чипс 1', 'Чипс 2', 'Чипс 3']);

  @ViewChild(PrizmChipsComponent, { static: true }) chipsComponent!: PrizmChipsComponent;

  public onEnter(value: string): void {
    if (value === '') return;
    this.chipsComponent.addChips(value);
    this.requiredInputControl.patchValue('');
  }
}
