```ts
import { NgModule } from '@angular/core';
import { of } from 'rxjs';
import { PRIZM_LANGUAGE, PRIZM_RUSSIAN_LANGUAGE } from '@prizm-ui/i18n';

@NgModule({
  providers: [
    {
      provide: PRIZM_LANGUAGE,
      useValue: of({
        ...PRIZM_RUSSIAN_LANGUAGE,
        // Preserve the rest of each nested dictionary when overriding a label.
        fileUpload: {
          ...PRIZM_RUSSIAN_LANGUAGE.fileUpload,
          dropzone__title: 'Загрузка файлов',
        },
        cron: {
          ...PRIZM_RUSSIAN_LANGUAGE.cron,
          submitText: 'ОБНОВИТЬ',
        },
      }),
    },
  ],
})
export class AppModule {}
```
