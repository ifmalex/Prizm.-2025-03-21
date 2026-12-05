import { TuiButton } from '@taiga-ui/core';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { TuiDocCopyComponent } from './copy.component';

@NgModule({
  imports: [CommonModule, TuiButton],
  declarations: [TuiDocCopyComponent],
  exports: [TuiDocCopyComponent],
})
export class TuiDocCopyModule {}
