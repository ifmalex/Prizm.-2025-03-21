```ts
import { NgModule } from '@angular/core';
import {
  prizmLanguageSwitcher,
  PrizmLanguageSwitcher,
  PRIZM_RUSSIAN_LANGUAGE,
  PRIZM_ENGLISH_LANGUAGE,
} from '@prizm-ui/i18n';

@NgModule({
  providers: [
    ...prizmLanguageSwitcher(async language =>
      language === 'english' ? PRIZM_ENGLISH_LANGUAGE : PRIZM_RUSSIAN_LANGUAGE
    ),
    PrizmLanguageSwitcher,
  ],
})
export class AppModule {
  constructor(switcher: PrizmLanguageSwitcher) {
    // Use 'russian' and 'english', rather than ISO country/language codes.
    switcher.setLanguage('russian');
  }
}
```
