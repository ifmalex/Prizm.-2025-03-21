import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';

@Component({
    selector: 'prizm-overlay-example',
    templateUrl: './ast.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class AstComponent {
  readonly exampleModule: RawLoaderContent = import("./examples/import-component.md.raw.generated");
  readonly buttonExample: TuiDocExample = {
    TypeScript: import("./examples/button/button.component.raw.generated"),
    HTML: import("./examples/button/button.component.html.raw.generated"),
  };
  readonly accordionExample: TuiDocExample = {
    TypeScript: import("./examples/accordion/accordion.component.raw.generated"),
    HTML: import("./examples/accordion/accordion.component.html.raw.generated"),
  };
  readonly breadcrumbExample: TuiDocExample = {
    TypeScript: import("./examples/breadcrumb/breadcrumb.component.raw.generated"),
    HTML: import("./examples/breadcrumb/breadcrumb.component.html.raw.generated"),
  };
  readonly checkboxExample: TuiDocExample = {
    TypeScript: import("./examples/checkbox/checkbox.component.raw.generated"),
    HTML: import("./examples/checkbox/checkbox.component.html.raw.generated"),
  };
  readonly radioExample: TuiDocExample = {
    TypeScript: import("./examples/radio/radio.component.raw.generated"),
    HTML: import("./examples/radio/radio.component.html.raw.generated"),
  };
  readonly chipsExample: TuiDocExample = {
    TypeScript: import("./examples/chips/chips.component.raw.generated"),
    HTML: import("./examples/chips/chips.component.html.raw.generated"),
  };
  readonly dropdownExample: TuiDocExample = {
    TypeScript: import("./examples/dropdown/dropdown.component.raw.generated"),
    HTML: import("./examples/dropdown/dropdown.component.html.raw.generated"),
  };
  readonly multiSelectExample: TuiDocExample = {
    TypeScript: import("./examples/multi-select/multi-select.component.raw.generated"),
    HTML: import("./examples/multi-select/multi-select.component.html.raw.generated"),
  };
  readonly inputNumberExample: TuiDocExample = {
    TypeScript: import("./examples/input-number/input-number.component.raw.generated"),
    HTML: import("./examples/input-number/input-number.component.html.raw.generated"),
  };
  readonly inputExample: TuiDocExample = {
    TypeScript: import("./examples/input/input.component.raw.generated"),
    HTML: import("./examples/input/input.component.html.raw.generated"),
  };
  readonly textareaExample: TuiDocExample = {
    TypeScript: import("./examples/textarea/textarea.component.raw.generated"),
    HTML: import("./examples/textarea/textarea.component.html.raw.generated"),
  };
  readonly inputSwitchExample: TuiDocExample = {
    TypeScript: import("./examples/input-switch/input-switch.component.raw.generated"),
    HTML: import("./examples/input-switch/input-switch.component.html.raw.generated"),
  };
  readonly splitButtonExample: TuiDocExample = {
    TypeScript: import("./examples/split-button/split-button.component.raw.generated"),
    HTML: import("./examples/split-button/split-button.component.html.raw.generated"),
  };
  readonly toggleButtonExample: TuiDocExample = {
    TypeScript: import("./examples/toggle-button/toggle-button.component.raw.generated"),
    HTML: import("./examples/toggle-button/toggle-button.component.html.raw.generated"),
  };
  readonly spinnerExample: TuiDocExample = {
    TypeScript: import("./examples/spinner/spinner.component.raw.generated"),
    HTML: import("./examples/spinner/spinner.component.html.raw.generated"),
  };
  readonly tooltipExample: TuiDocExample = {
    TypeScript: import("./examples/tooltip/tooltip.component.raw.generated"),
    HTML: import("./examples/tooltip/tooltip.component.html.raw.generated"),
  };
  readonly tabsExample: TuiDocExample = {
    TypeScript: import("./examples/tabs/tabs.component.raw.generated"),
    HTML: import("./examples/tabs/tabs.component.html.raw.generated"),
  };
  readonly inputSelectExample: TuiDocExample = {
    TypeScript: import("./examples/input-select/input-select.component.raw.generated"),
    HTML: import("./examples/input-select/input-select.component.html.raw.generated"),
  };
}
