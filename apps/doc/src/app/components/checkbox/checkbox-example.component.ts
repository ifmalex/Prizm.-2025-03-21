import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';

type TCheckboxSize = 'l' | 's';

@Component({
    templateUrl: './checkbox-example.component.html',
    styleUrls: ['./checkbox-example.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class CheckboxExampleComponent {
  public checked = false;
  public label = 'Свойство 1';
  public disabled = false;
  public indeterminate = false;

  public sizeVariants: TCheckboxSize[] = ['s'];
  public size: TCheckboxSize = this.sizeVariants[0];

  readonly exampleBasicCheckbox: TuiDocExample = {
    TypeScript: import("./examples/checkbox-basic-example/checkbox-basic-example.component.raw.generated"),
    HTML: import("./examples/checkbox-basic-example/checkbox-basic-example.component.html.raw.generated"),
  };

  readonly checkboxGroup: TuiDocExample = {
    TypeScript: import("./examples/checkbox-group-example/checkbox-group-example.component.raw.generated"),
    HTML: import("./examples/checkbox-group-example/checkbox-group-example.component.html.raw.generated"),
  };

  readonly exampleReactiveFormCheckbox: TuiDocExample = {
    TypeScript: import("./examples/checkbox-form-example/checkbox-form-example.component.raw.generated"),
    HTML: import("./examples/checkbox-form-example/checkbox-form-example.component.html.raw.generated"),
    LESS: import("./examples/checkbox-form-example/checkbox-form-example.component.less.raw.generated"),
  };

  readonly setupModule: RawLoaderContent = import("./examples/setup-module.md.raw.generated");
}
