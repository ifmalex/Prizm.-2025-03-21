import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TuiDocExample } from '@prizm-ui/doc';

@Component({
    selector: 'prizm-zoom-control-example',
    templateUrl: './zoom-control-example.component.html',
    styleUrls: ['./zoom-control-example.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class ZoomControlExampleComponent {
  public readonly zoomControlBasicExample: TuiDocExample = {
    TypeScript: import("./examples/zoom-control-example-basic/zoom-control-example-basic.component.raw.generated"),
    HTML: import("./examples/zoom-control-example-basic/zoom-control-example-basic.component.html.raw.generated"),
    LESS: import("./examples/zoom-control-example-basic/zoom-control-example-basic.component.less.raw.generated"),
  };
}
