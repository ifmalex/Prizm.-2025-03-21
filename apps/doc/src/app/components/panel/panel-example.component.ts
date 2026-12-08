import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';

@Component({
    selector: 'prizm-example-panel',
    templateUrl: './panel-example.component.html',
    styleUrls: ['./panel-example.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class PanelExampleComponent {
  public withBackButton = true;
  public header = 'Header text is here';
  public radius: string | null = null;
  public height: string | null = null;
  public subheader = 'Subheader text is here';
  public background: string | null = null;

  public readonly panelBasicExample: TuiDocExample = {
    TypeScript: import("./examples/panel-example-basic/panel-example-basic.component.raw.generated"),
    HTML: import("./examples/panel-example-basic/panel-example-basic.component.html.raw.generated"),
    LESS: import("./examples/panel-example-basic/panel-example-basic.component.less.raw.generated"),
  };

  public readonly panelWithBackExample: TuiDocExample = {
    TypeScript: import("./examples/panel-example-with-back/panel-example-with-back.component.raw.generated"),
    HTML: import("./examples/panel-example-with-back/panel-example-with-back.component.html.raw.generated"),
    LESS: import("./examples/panel-example-with-back/panel-example-with-back.component.less.raw.generated"),
  };

  public readonly panelWithBreadcrumbsExample: TuiDocExample = {
    TypeScript: import(
      "./examples/panel-example-with-breadcrumbs/panel-example-with-breadcrumbs.component.raw.generated"
    ),
    HTML: import(
      "./examples/panel-example-with-breadcrumbs/panel-example-with-breadcrumbs.component.html.raw.generated"
    ),
    LESS: import(
      "./examples/panel-example-with-breadcrumbs/panel-example-with-breadcrumbs.component.less.raw.generated"
    ),
  };

  public readonly panelWithTabsExample: TuiDocExample = {
    TypeScript: import("./examples/panel-example-with-tabs/panel-example-with-tabs.component.raw.generated"),
    HTML: import("./examples/panel-example-with-tabs/panel-example-with-tabs.component.html.raw.generated"),
    LESS: import("./examples/panel-example-with-tabs/panel-example-with-tabs.component.less.raw.generated"),
  };

  public readonly panelWithPagesExample: TuiDocExample = {
    TypeScript: import("./examples/panel-example-with-pages/panel-example-with-pages.component.raw.generated"),
    HTML: import("./examples/panel-example-with-pages/panel-example-with-pages.component.html.raw.generated"),
    LESS: import("./examples/panel-example-with-pages/panel-example-with-pages.component.less.raw.generated"),
  };

  public readonly panelWithInstrumentsSimpleExample: TuiDocExample = {
    TypeScript: import(
      "./examples/panel-example-with-instruments-simple/panel-example-with-instruments-simple.component.raw.generated"
    ),
    HTML: import(
      "./examples/panel-example-with-instruments-simple/panel-example-with-instruments-simple.component.html.raw.generated"
    ),
    LESS: import(
      "./examples/panel-example-with-instruments-simple/panel-example-with-instruments-simple.component.less.raw.generated"
    ),
  };

  public readonly panelWithInstrumentsHardExample: TuiDocExample = {
    TypeScript: import(
      "./examples/panel-example-with-instruments-hard/panel-example-with-instruments-hard.component.raw.generated"
    ),
    HTML: import(
      "./examples/panel-example-with-instruments-hard/panel-example-with-instruments-hard.component.html.raw.generated"
    ),
    LESS: import(
      "./examples/panel-example-with-instruments-hard/panel-example-with-instruments-hard.component.less.raw.generated"
    ),
  };

  public readonly setupModule: RawLoaderContent = import("./examples/setup-module.md.raw.generated");
}
