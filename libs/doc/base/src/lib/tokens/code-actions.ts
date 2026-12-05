import { TuiContext } from '@taiga-ui/cdk';
import { InjectionToken } from '@angular/core';
import { PolymorpheusContent } from '@taiga-ui/polymorpheus';

export const PRIZM_DOC_CODE_ACTIONS = new InjectionToken<PolymorpheusContent<TuiContext<string>>>(
  `[PRIZM_DOC_CODE_ACTIONS]: Code actions for the opened tab with code example`,
  {
    factory: (): PolymorpheusContent<TuiContext<string>> => ``,
  }
);
