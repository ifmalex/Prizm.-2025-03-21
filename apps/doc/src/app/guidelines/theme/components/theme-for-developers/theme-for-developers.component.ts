import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TuiRawLoaderContent } from '@taiga-ui/addon-doc';

@Component({
  selector: 'prizm-theme-for-developers',
  templateUrl: './theme-for-developers.component.html',
  styleUrls: ['./theme-for-developers.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class ThemeForDevelopersComponent {
  public readonly setup: TuiRawLoaderContent = import("./../examples/setup.md.raw.generated");
  public readonly setupModule: TuiRawLoaderContent = import("./../examples/setup-module.md.raw.generated");
  public readonly setupStyles: TuiRawLoaderContent = import("./../examples/setup-styles.md.raw.generated");
  public readonly themeSwitcher: TuiRawLoaderContent = import("./../examples/theme-switcher.md.raw.generated");
  public readonly themeReverse: TuiRawLoaderContent = import("./../examples/theme-reverse.md.raw.generated");
  public readonly styleVariables: TuiRawLoaderContent = import("./../examples/style-variables.md.raw.generated");
  public readonly customTheme: TuiRawLoaderContent = import("./../examples/custom-theme.md.raw.generated");
  public readonly customThemePalette: TuiRawLoaderContent = import(
    "./../examples/custom-theme-palette.md.raw.generated"
  );
  public readonly customThemeCss: TuiRawLoaderContent = import("./../examples/custom-theme-css.md.raw.generated");
  public readonly customThemeInverted: TuiRawLoaderContent = import(
    "./../examples/custom-theme-inverted.md.raw.generated"
  );
  public readonly customThemeSetup: TuiRawLoaderContent = import("./../examples/custom-theme-setup.md.raw.generated");
  public readonly updatedPalette: TuiRawLoaderContent = import("./../examples/updated-palette.md.raw.generated");
}
