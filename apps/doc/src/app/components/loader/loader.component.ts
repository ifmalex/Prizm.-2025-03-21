import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PrizmSize } from '@prizm-ui/components';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';

@Component({
    selector: 'prizm-loader-example',
    templateUrl: './loader.component.html',
    styleUrls: ['./loader.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class LoaderComponent {
  public showLoader = true;
  public inheritColor = false;
  public overlay = true;
  public size: PrizmSize = 's';

  readonly setupModule: RawLoaderContent = import("./examples/setup-module.md.raw.generated");

  readonly exampleBase: TuiDocExample = {
    TypeScript: import("./examples/base/loader-base-example.component.ts.raw.generated"),
    HTML: import("./examples/base/loader-base-example.component.html.raw.generated"),
  };
}
