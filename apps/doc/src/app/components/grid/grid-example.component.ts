import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';

@Component({
    selector: 'prizm-grid-example',
    templateUrl: './grid-example.component.html',
    styleUrls: ['./grid-example.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class GridExampleComponent {
  public readonly gridBasicExample: TuiDocExample = {
    TypeScript: import("./examples/grid-example-basic/grid-example-basic.component.raw.generated"),
    HTML: import("./examples/grid-example-basic/grid-example-basic.component.html.raw.generated"),
    LESS: import("./examples/grid-example-basic/grid-example-basic.component.less.raw.generated"),
  };

  public readonly setupModule: RawLoaderContent = import("./examples/setup-module.md.raw.generated");
}
