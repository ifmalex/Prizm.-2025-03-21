import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';

@Component({
    selector: 'prizm-overlay-example',
    templateUrl: './overlay.component.html',
    styleUrls: ['./overlay.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class OverlayComponent {
  // List inputs
  styleClass!: string;
  label = 'Button Name';

  // list
  readonly typeVariants: ReadonlyArray<'button' | 'submit' | 'reset'> = ['submit', 'reset', 'button'];
  type = this.typeVariants[0];

  icon!: string;

  readonly iconPosVariants: ReadonlyArray<unknown> = ['left', 'right', 'top', 'bottom'];
  iconPos: unknown = this.iconPosVariants[0];
  disabled = false;
  badge!: string;
  style!: string;

  readonly exampleModule: RawLoaderContent = import("./examples/import-module.md.raw.generated");

  readonly globalExample: TuiDocExample = {
    TypeScript: import("./examples/global/template.raw.generated"),
    HTML: import("./examples/global/template.html.raw.generated"),
  };

  readonly relativeExample: TuiDocExample = {
    TypeScript: import("./examples/relative/template.raw.generated"),
    HTML: import("./examples/relative/template.html.raw.generated"),
  };

  readonly customContextExample: TuiDocExample = {
    TypeScript: import("./examples/custom-context/custom-context.component.raw.generated"),
    HTML: import("./examples/custom-context/custom-context.component.html.raw.generated"),
  };

  readonly fullscreenExample: TuiDocExample = {
    TypeScript: import("./examples/fullscreen/template.raw.generated"),
    HTML: import("./examples/fullscreen/template.html.raw.generated"),
  };

  readonly slideExample: TuiDocExample = {
    TypeScript: import("./examples/slide/template.raw.generated"),
    HTML: import("./examples/slide/template.html.raw.generated"),
  };

  readonly withComponentExample: TuiDocExample = {
    TypeScript: import("./examples/with-component/template.raw.generated"),
    HTML: import("./examples/with-component/template.html.raw.generated"),
  };
}
