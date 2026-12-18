import './navigation.module.doc-metadata.generated';
import { PolymorpheusTemplate, PolymorpheusOutlet } from '@taiga-ui/polymorpheus';
import { TuiTextfieldControllerModule, TuiInputModule } from '@taiga-ui/legacy';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TuiActiveZone, TuiAutoFocus, TuiLet } from '@taiga-ui/cdk';
import {
  TuiDataList,
  TuiExpand,
  TuiScrollbar,
  TuiScrollable,
  TuiDropdown,
  TuiIcon,
  TuiLink,
  TuiButton,
} from '@taiga-ui/core';
import { TuiAccordion } from '@taiga-ui/kit';
import { TuiScrollIntoViewLinkModule } from '../../directives/scroll-into-view/scroll-into-view.module';
import { TuiDocNavigationComponent } from './navigation.component';
import { PrizmChipsItemComponent, PrizmToggleComponent } from '@prizm-ui/components';
import { PrizmCallFuncPipe, PrizmLetDirective } from '@prizm-ui/helpers';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    PrizmToggleComponent,
    PolymorpheusTemplate,
    PolymorpheusOutlet,
    TuiScrollIntoViewLinkModule,
    TuiButton,
    TuiInputModule,
    TuiTextfieldControllerModule,
    TuiActiveZone,
    TuiLet,
    TuiLink,
    ...TuiExpand,
    ...TuiDropdown,
    ...TuiAccordion,
    PrizmCallFuncPipe,
    TuiScrollbar,
    TuiScrollable,
    TuiIcon,
    PrizmLetDirective,
    ...TuiDataList,
    TuiAutoFocus,
    PrizmChipsItemComponent,
  ],
  declarations: [TuiDocNavigationComponent],
  exports: [TuiDocNavigationComponent],
})
export class PrizmDocNavigationModule {}
