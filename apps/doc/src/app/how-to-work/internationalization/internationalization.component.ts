import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';

@Component({
  selector: 'prizm-for-developers',
  templateUrl: './internationalization.component.html',
  styleUrls: ['./internationalization.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class InternationalizationComponent {
  public readonly setupModule: RawLoaderContent = import("./examples/setup-module.md.raw.generated");
  public readonly updateDictionaryModule: RawLoaderContent = import(
    "./examples/update-dictionary-module.md.raw.generated"
  );
  readonly languageSwitcher: TuiDocExample = {
    TypeScript: import("./examples/language-switcher/language-switcher-example.component.ts.raw.generated"),
    HTML: import("./examples/language-switcher/language-switcher-example.component.html.raw.generated"),
  };
}
