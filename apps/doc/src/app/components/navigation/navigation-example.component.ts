import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TuiRawLoaderContent } from '@taiga-ui/addon-doc';
import { INavigationTree } from '@prizm-ui/components';
import { NAVIGATION_EXAMPLE } from './navigation-example.const';
import { PrizmIconsFullRegistry } from '@prizm-ui/icons/core';
import { prizmIconsBatteryThreeQuarters, prizmIconsList } from '@prizm-ui/icons/full/source';
import { prizmIconsMusic } from '@prizm-ui/icons/base/source';

@Component({
  selector: 'prizm-navigation-example',
  templateUrl: './navigation-example.component.html',
  styleUrls: ['./navigation-example.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [],
  standalone: false,
})
export class NavigationExampleComponent {
  public readonly exampleNavigationBasic: Record<string, TuiRawLoaderContent> = {
    TypeScript: import("./examples/navigation-basic-example/navigation-basic-example.component.raw.generated"),
    Module: import("./examples/navigation-basic-example/navigation-basic-example.module.raw.generated"),
    HTML: import("./examples/navigation-basic-example/navigation-basic-example.component.html.raw.generated"),
    LESS: import("./examples/navigation-basic-example/navigation-basic-example.component.less.raw.generated"),
  };

  public readonly setupModule: TuiRawLoaderContent = import("./examples/setup-module.md.raw.generated");

  public navigationTree: INavigationTree[] = NAVIGATION_EXAMPLE;
  activeElement = NAVIGATION_EXAMPLE[1];

  private readonly iconsFullRegistry = inject(PrizmIconsFullRegistry);

  constructor() {
    this.iconsFullRegistry.registerIcons(prizmIconsMusic, prizmIconsList, prizmIconsBatteryThreeQuarters);
  }
}
