import { Component, ChangeDetectionStrategy } from '@angular/core';
import { PrizmSplitterOrientation } from '@prizm-ui/components';

import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';

@Component({
    templateUrl: './splitter-example.component.html',
    styleUrls: ['./splitter-example.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class PrizmSplitterExampleComponent {
  public orientationVariants: Array<PrizmSplitterOrientation> = ['horizontal', 'vertical'];
  public orientation: PrizmSplitterOrientation = 'horizontal';

  readonly basic: TuiDocExample = {
    TypeScript: import("./examples/basic/basic.component.raw.generated"),
    HTML: import("./examples/basic/basic.component.html.raw.generated"),
  };

  readonly vertical: TuiDocExample = {
    TypeScript: import("./examples/vertical/vertical.component.raw.generated"),
    HTML: import("./examples/vertical/vertical.component.html.raw.generated"),
  };

  readonly nested: TuiDocExample = {
    TypeScript: import("./examples/nested/nested.component.raw.generated"),
    HTML: import("./examples/nested/nested.component.html.raw.generated"),
  };

  readonly limitSize: TuiDocExample = {
    TypeScript: import("./examples/limit-size/limit-size.component.raw.generated"),
    HTML: import("./examples/limit-size/limit-size.component.html.raw.generated"),
  };

  readonly areasControl: TuiDocExample = {
    TypeScript: import("./examples/areas-control-size/areas-control-size.component.raw.generated"),
    HTML: import("./examples/areas-control-size/areas-control-size.component.html.raw.generated"),
  };

  readonly areasControlDisplayNone: TuiDocExample = {
    TypeScript: import("./examples/areas-control-display-none/areas-control-display-none.component.raw.generated"),
    HTML: import("./examples/areas-control-display-none/areas-control-display-none.component.html.raw.generated"),
  };

  readonly areasControlNgIf: TuiDocExample = {
    TypeScript: import("./examples/areas-control-ngif/areas-control-ngif.component.raw.generated"),
    HTML: import("./examples/areas-control-ngif/areas-control-ngif.component.html.raw.generated"),
  };

  readonly customGutter: TuiDocExample = {
    TypeScript: import("./examples/custom-gutter/custom-gutter.component.raw.generated"),
    HTML: import("./examples/custom-gutter/custom-gutter.component.html.raw.generated"),
  };

  readonly setupModule: RawLoaderContent = import("./examples/setup-module.md.raw.generated");
}
