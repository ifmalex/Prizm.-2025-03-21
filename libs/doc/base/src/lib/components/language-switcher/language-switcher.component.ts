import { tuiCapitalizeFirstLetter } from '@taiga-ui/legacy';
import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { TUI_ASSETS_PATH } from '@taiga-ui/core';
import { TuiCountryIsoCode, TuiLanguageName, TuiLanguageSwitcherService } from '@taiga-ui/i18n';

@Component({
  selector: `prizm-language-switcher`,
  templateUrl: `./language-switcher.component.html`,
  styleUrls: [`./language-switcher.component.less`],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class PrizmDocLanguageSwitcherComponent {
  readonly language = new UntypedFormControl(tuiCapitalizeFirstLetter(this.switcher.language));

  readonly flags: Map<TuiLanguageName, TuiCountryIsoCode> = new Map([
    [`chinese`, 'CN'],
    [`dutch`, 'NL'],
    [`english`, 'GB'],
    [`french`, 'FR'],
    [`german`, 'DE'],
    [`italian`, 'IT'],
    [`polish`, 'PL'],
    [`portuguese`, 'PT'],
    [`russian`, 'RU'],
    [`spanish`, 'ES'],
    [`turkish`, 'TR'],
    [`ukrainian`, 'UA'],
    [`vietnamese`, 'VN'],
  ]);

  readonly names: TuiLanguageName[] = Array.from(this.flags.keys());

  constructor(
    @Inject(TuiLanguageSwitcherService) readonly switcher: TuiLanguageSwitcherService,
    @Inject(TUI_ASSETS_PATH) private readonly iconsPath: string
  ) {}

  public getFlagPath(code?: TuiCountryIsoCode): string | null {
    return code ? `${this.iconsPath}/flags/${code.toLowerCase()}.svg` : null;
  }
}
