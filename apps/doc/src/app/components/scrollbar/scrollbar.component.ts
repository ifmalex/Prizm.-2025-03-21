import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';
import { PrizmScrollbarVisibility, PrizmSizeL, PrizmSizeM } from '@prizm-ui/components';

@Component({
    selector: 'prizm-scrollbar-example',
    templateUrl: './scrollbar.component.html',
    styleUrls: ['./scrollbar.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class ScrollbarComponent {
  public readonly visibilityVariants: ReadonlyArray<PrizmScrollbarVisibility> = ['auto', 'hidden', 'visible'];
  public visibility: PrizmScrollbarVisibility = this.visibilityVariants[0];

  public readonly setupModule: RawLoaderContent = import("./examples/setup-module.md.raw.generated");

  public readonly exampleBase: TuiDocExample = {
    TypeScript: import("./examples/base/scrollbar-base-example.component.ts.raw.generated"),
    HTML: import("./examples/base/scrollbar-base-example.component.html.raw.generated"),
  };

  public readonly exampleHorizontal: TuiDocExample = {
    TypeScript: import("./examples/horizontal/scrollbar-horizontal-example.component.ts.raw.generated"),
    HTML: import("./examples/horizontal/scrollbar-horizontal-example.component.html.raw.generated"),
  };

  public readonly exampleHidden: TuiDocExample = {
    TypeScript: import("./examples/hidden/scrollbar-hidden-example.component.ts.raw.generated"),
    HTML: import("./examples/hidden/scrollbar-hidden-example.component.html.raw.generated"),
  };

  public readonly exampleVisible: TuiDocExample = {
    TypeScript: import("./examples/visible/scrollbar-visible-example.component.ts.raw.generated"),
    HTML: import("./examples/visible/scrollbar-visible-example.component.html.raw.generated"),
  };

  public readonly exampleAll: TuiDocExample = {
    TypeScript: import("./examples/all/scrollbar-all-example.component.ts.raw.generated"),
    HTML: import("./examples/all/scrollbar-all-example.component.html.raw.generated"),
  };
}
