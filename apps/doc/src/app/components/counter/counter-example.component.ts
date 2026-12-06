import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PrizmCounterPosition, PrizmCounterStatus } from '@prizm-ui/components';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';

@Component({
    selector: 'prizm-counter-example',
    templateUrl: './counter-example.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class CounterExampleComponent {
  public status: PrizmCounterStatus = 'info';
  public disabled = false;
  public value = 10;
  public maxValue = 99;
  public position: PrizmCounterPosition = 'tr';
  public class = '';

  public statusVariants: PrizmCounterStatus[] = ['info', 'secondary', 'success', 'warning', 'danger'];
  public positionVariants: PrizmCounterPosition[] = ['tr', 'tl', 'br', 'bl'];
  readonly setupModule: RawLoaderContent = import("./examples/setup-module.md.raw.generated");

  readonly exampleBase: TuiDocExample = {
    TypeScript: import("./examples/base/counter-base-example.component.ts.raw.generated"),
    HTML: import("./examples/base/counter-base-example.component.html.raw.generated"),
  };

  readonly exampleDirective: TuiDocExample = {
    TypeScript: import("./examples/directive/counter-directive-example.component.ts.raw.generated"),
    HTML: import("./examples/directive/counter-directive-example.component.html.raw.generated"),
  };
}
