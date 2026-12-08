import './demo.module.doc-metadata.generated';
import { TuiTextfieldControllerModule, TuiTooltipModule, TuiSelectModule } from '@taiga-ui/legacy';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
  TuiDataList,
  TuiExpand,
  TuiGroup,
  TuiLabel,
  TuiIcon,
  TuiLink,
  TuiButton,
  TuiHint,
} from '@taiga-ui/core';
import { TuiDataListWrapper, TuiBlock, TuiRadio, TuiCheckbox } from '@taiga-ui/kit';
import { TuiDocDemoComponent } from './demo.component';
import { PrizmIndicatorComponent } from '@prizm-ui/components';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule,
    TuiLink,
    TuiButton,
    TuiSelectModule,
    ...TuiExpand,
    TuiGroup,
    TuiTooltipModule,
    TuiBlock,
    ...TuiRadio,
    TuiLabel,
    TuiIcon,
    ...TuiDataListWrapper,
    ...TuiDataList,
    TuiTextfieldControllerModule,
    ...TuiHint,
    TuiCheckbox,
  ],
  declarations: [TuiDocDemoComponent],
  exports: [TuiDocDemoComponent],
})
export class PrizmDocDemoModule {}
