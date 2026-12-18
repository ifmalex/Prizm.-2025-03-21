import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TuiDocExample } from '@prizm-ui/doc';

@Component({
    selector: 'prizm-side-menu-example',
    templateUrl: './side-menu-example.component.html',
    styleUrls: ['./side-menu-example.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class SideMenuExampleComponent {
  public readonly sideMenuBasicExample: TuiDocExample = {
    TypeScript: import("./examples/side-menu-example-basic/side-menu-example-basic.component.raw.generated"),
    HTML: import("./examples/side-menu-example-basic/side-menu-example-basic.component.html.raw.generated"),
    LESS: import("./examples/side-menu-example-basic/side-menu-example-basic.component.less.raw.generated"),
  };
}
