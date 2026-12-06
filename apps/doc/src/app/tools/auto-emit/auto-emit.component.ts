import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';

@Component({
    selector: 'prizm-overlay-example',
    templateUrl: './auto-emit.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class AutoEmitComponent {
  readonly exampleModule: RawLoaderContent = import("./examples/import-component.md.raw.generated");
  readonly baseExample: TuiDocExample = {
    TypeScript: import("./examples/base/base.component.raw.generated"),
    HTML: import("./examples/base/base.component.html.raw.generated"),
  };
}
