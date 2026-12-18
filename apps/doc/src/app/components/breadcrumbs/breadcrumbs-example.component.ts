import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';
import { IBreadcrumb } from '@prizm-ui/components';

@Component({
    selector: 'prizm-example-breadcrumbs',
    templateUrl: './breadcrumbs-example.component.html',
    styleUrls: ['./breadcrumbs-example.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class BreadcrumbsExampleComponent {
  public isFirstHome = false;
  public breadcrumbs: IBreadcrumb[] = [
    { name: 'Somebody' },
    { name: 'Once' },
    { name: 'Told me' },
    { name: 'The world' },
    { name: 'Is gonna roll me' },
  ];

  public readonly breadcrumbsBasicExample: TuiDocExample = {
    TypeScript: import("./examples/breadcrumbs-example-basic/breadcrumbs-example-basic.component.raw.generated"),
    HTML: import("./examples/breadcrumbs-example-basic/breadcrumbs-example-basic.component.html.raw.generated"),
  };

  public readonly breadcrumbsWithIconExample: TuiDocExample = {
    TypeScript: import(
      "./examples/breadcrumbs-example-with-icon/breadcrumbs-example-with-icon.component.raw.generated"
    ),
    HTML: import("./examples/breadcrumbs-example-with-icon/breadcrumbs-example-with-icon.component.html.raw.generated"),
  };

  public readonly breadcrumbsProjectionExample: TuiDocExample = {
    TypeScript: import(
      "./examples/breadcrumbs-projection-basic/breadcrumbs-example-projection.component.raw.generated"
    ),
    HTML: import("./examples/breadcrumbs-projection-basic/breadcrumbs-example-projection.component.html.raw.generated"),
  };

  public readonly setupModule: RawLoaderContent = import("./examples/setup-module.md.raw.generated");
}
