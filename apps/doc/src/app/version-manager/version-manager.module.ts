import './version-manager.module.doc-metadata.generated';
import { TuiTextfieldControllerModule, TuiSelectModule } from '@taiga-ui/legacy';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TuiDataList } from '@taiga-ui/core';
import { TuiStringifyContentPipe, TuiStringifyPipe } from '@taiga-ui/kit';

import { VersionManagerComponent } from './version-manager.component';
import { PrizmButtonComponent } from '@prizm-ui/components';
import { PrizmLetDirective } from '@prizm-ui/helpers';

@NgModule({
  imports: [
    CommonModule,
    PrizmLetDirective,
    PrizmButtonComponent,
    FormsModule,
    TuiSelectModule,
    ...TuiDataList,
    TuiTextfieldControllerModule,
    TuiStringifyPipe,
    TuiStringifyContentPipe,
  ],
  declarations: [VersionManagerComponent],
  exports: [VersionManagerComponent],
})
export class VersionManagerModule {}
