import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';

@Component({
    selector: 'prizm-overlay-example',
    templateUrl: './polymorph.component.html',
    styleUrls: ['./polymorph.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class PolymorphComponent {
  readonly exampleModule: RawLoaderContent = import("./examples/import-module.md.raw.generated");

  readonly baseExample: TuiDocExample = {
    TypeScript: import("./examples/base/base.component.raw.generated"),
    Module: import("./examples/base/base.module.raw.generated"),
    HTML: import("./examples/base/base.component.html.raw.generated"),
  };
  readonly numberExample: TuiDocExample = {
    TypeScript: import("./examples/number/number.component.raw.generated"),
    Module: import("./examples/number/number.module.raw.generated"),
    HTML: import("./examples/number/number.component.html.raw.generated"),
  };
  readonly functionExample: TuiDocExample = {
    TypeScript: import("./examples/function/function.component.raw.generated"),
    Module: import("./examples/function/function.module.raw.generated"),
    HTML: import("./examples/function/function.component.html.raw.generated"),
  };
  readonly templateExample: TuiDocExample = {
    TypeScript: import("./examples/template/template.component.raw.generated"),
    Module: import("./examples/template/template.module.raw.generated"),
    HTML: import("./examples/template/template.component.html.raw.generated"),
  };
  readonly componentExample: TuiDocExample = {
    TypeScript: import("./examples/component/component.component.raw.generated"),
    SubComponent: import("./examples/component/sub-component.raw.generated"),
    Module: import("./examples/component/component.module.raw.generated"),
    HTML: import("./examples/component/component.component.html.raw.generated"),
  };
  readonly injectorExample: TuiDocExample = {
    TypeScript: import("./examples/injector/injector.component.raw.generated"),
    SubComponent: import("./examples/injector/sub-component.raw.generated"),
    Module: import("./examples/injector/injector.module.raw.generated"),
    HTML: import("./examples/injector/injector.component.html.raw.generated"),
  };
}
