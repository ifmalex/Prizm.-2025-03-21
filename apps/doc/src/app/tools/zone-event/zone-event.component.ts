import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';

@Component({
    selector: 'prizm-zone-event-example',
    templateUrl: './zone-event.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class ZoneEventComponent {
  readonly exampleModule: RawLoaderContent = import("./examples/import-module.md.raw.generated");

  readonly baseExample: TuiDocExample = {
    TypeScript: import("./examples/base/base.component.raw.generated"),
    HTML: import("./examples/base/base.component.html.raw.generated"),
  };
}
