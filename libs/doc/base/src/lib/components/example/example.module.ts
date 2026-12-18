import './example.module.doc-metadata.generated';
import { PolymorpheusTemplate, PolymorpheusOutlet } from '@taiga-ui/polymorpheus';
import { TuiButton } from '@taiga-ui/core';
import { TuiTabs } from '@taiga-ui/kit';
import { TuiMapperPipe } from '@taiga-ui/cdk';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { PrizmDocCodeModule } from '../code/code.module';
import { TuiDocCopyModule } from '../copy/copy.module';
import { PrizmDocExampleComponent } from './example.component';
import { PrizmDocExampleCapitalizePipe } from './example-capitalize.pipe';
import { PrizmDocExampleGetTabsPipe } from './example-get-tabs.pipe';
import {
  PrizmButtonComponent,
  PrizmDataListModule,
  PrizmDropdownControllerDirective,
  PrizmDropdownHostModule,
  PrizmSwitcherComponent,
} from '@prizm-ui/components';

@NgModule({
  imports: [
    CommonModule,
    ClipboardModule,
    PrizmSwitcherComponent,
    ...TuiTabs,
    TuiButton,
    TuiMapperPipe,
    TuiDocCopyModule,
    PrizmDocCodeModule,
    PolymorpheusTemplate,
    PolymorpheusOutlet,
    PrizmButtonComponent,
    PrizmDropdownHostModule,
    PrizmDataListModule,
    PrizmDropdownControllerDirective,
  ],
  declarations: [PrizmDocExampleComponent, PrizmDocExampleGetTabsPipe, PrizmDocExampleCapitalizePipe],
  exports: [PrizmDocExampleComponent, PrizmDocExampleGetTabsPipe, PrizmDocExampleCapitalizePipe],
})
export class PrizmDocExampleModule {}
