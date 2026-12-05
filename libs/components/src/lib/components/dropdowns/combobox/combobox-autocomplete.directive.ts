import { Directive } from '@angular/core';
import { PRIZM_COMBOBOX_SHOW_DROPDOWN_ON_EMPTY } from './combobox.options';

@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector -- Preserve the public input adapter scoped to prizm-combobox.
  selector: 'prizm-combobox[autocomplete]',
  standalone: true,
  providers: [
    {
      provide: PRIZM_COMBOBOX_SHOW_DROPDOWN_ON_EMPTY,
      useValue: false,
    },
  ],
})
export class PrizmComboboxAutocompleteDirective {}
