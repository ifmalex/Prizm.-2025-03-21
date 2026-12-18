import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';

@Component({
    selector: 'prizm-ast-html-doc',
    templateUrl: './ast-html.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class AstHtmlComponent {
  readonly exampleModule: RawLoaderContent = import("./examples/import-component.md.raw.generated");
  readonly baseExample: TuiDocExample = {
    TypeScript: import("./examples/base/base.component.raw.generated"),
    HTML: import("./examples/base/base.component.html.raw.generated"),
  };
  readonly stringifyExample: TuiDocExample = {
    TypeScript: import("./examples/stringify/stringify.component.raw.generated"),
    HTML: import("./examples/stringify/stringify.component.html.raw.generated"),
  };
}
