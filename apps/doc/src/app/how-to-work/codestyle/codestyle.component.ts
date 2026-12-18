import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RawLoaderContent } from '@prizm-ui/doc';

@Component({
    selector: `prizm-codestyle`,
    templateUrl: `codestyle.component.html`,
    styleUrls: [`./codestyle.component.less`],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class CodestyleComponent {
  public readonly linters: RawLoaderContent = import("./examples/linters.md.raw.generated");
  public readonly structure: RawLoaderContent = import("./examples/structure.md.raw.generated");
  public readonly styles: RawLoaderContent = import("./examples/styles.md.raw.generated");
  public readonly stylesVariableHtml: RawLoaderContent = import("./examples/styles-variables-html.md.raw.generated");
  public readonly stylesVariableCss: RawLoaderContent = import("./examples/styles-variables-css.md.raw.generated");
  public readonly pureClass: RawLoaderContent = import("./examples/pure-class.md.raw.generated");
  public readonly privateVariables: RawLoaderContent = import("./examples/private-variables.md.raw.generated");
}
