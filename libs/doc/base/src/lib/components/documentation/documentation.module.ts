import './documentation.module.doc-metadata.generated';
import {
  TuiPrimitiveTextfieldModule,
  TuiTextfieldControllerModule,
  TuiTooltipModule,
  TuiInputNumberModule,
  TuiSelectModule,
} from '@taiga-ui/legacy';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TuiNotification, TuiDataList, TuiGroup, TuiDropdown, TuiLink } from '@taiga-ui/core';
import { TuiDataListWrapper, TuiBadge, TuiSwitch } from '@taiga-ui/kit';

import { PrizmInputOpacityDirective } from '../../internal/input-opacity/input-opacity.directive';
import { PrizmDocDocumentationComponent } from './documentation.component';
import { PrizmDocDocumentationPropertyConnectorDirective } from './documentation-property-connector.directive';
import { PrizmHintDirective, PrizmIndicatorComponent, PrizmMapperPipe } from '@prizm-ui/components';
import { PrizmCallFuncPipe, PrizmLetDirective } from '@prizm-ui/helpers';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TuiBadge,
    TuiSelectModule,
    TuiSwitch,
    TuiTooltipModule,
    TuiLink,
    TuiInputNumberModule,
    TuiGroup,
    PrizmInputOpacityDirective,
    TuiPrimitiveTextfieldModule,
    TuiTextfieldControllerModule,
    PrizmIndicatorComponent,
    PrizmHintDirective,
    PrizmMapperPipe,
    ...TuiDropdown,
    ...TuiDataList,
    PrizmLetDirective,
    ...TuiDataListWrapper,
    TuiNotification,
    PrizmCallFuncPipe,
  ],
  declarations: [PrizmDocDocumentationComponent, PrizmDocDocumentationPropertyConnectorDirective],
  exports: [PrizmDocDocumentationComponent, PrizmDocDocumentationPropertyConnectorDirective],
})
export class PrizmDocDocumentationModule {}
