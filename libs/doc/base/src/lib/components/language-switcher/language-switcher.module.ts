import { TuiSelectModule } from '@taiga-ui/legacy';
import { TuiDataList } from '@taiga-ui/core';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { PrizmDocLanguageSwitcherComponent } from './language-switcher.component';

@NgModule({
  exports: [PrizmDocLanguageSwitcherComponent],
  declarations: [PrizmDocLanguageSwitcherComponent],
  imports: [CommonModule, TuiSelectModule, ...TuiDataList, ReactiveFormsModule],
})
export class TuiLanguageSwitcherModule {}
