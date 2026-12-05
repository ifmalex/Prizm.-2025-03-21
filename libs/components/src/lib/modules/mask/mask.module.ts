import { NgModule } from '@angular/core';

import { NgxMaskConfig, NgxMaskDirective, NgxMaskPipe, provideEnvironmentNgxMask } from 'ngx-mask';

const maskConfig: Partial<NgxMaskConfig> = {
  validation: false,
  clearIfNotMatch: true,
};

@NgModule({
  imports: [NgxMaskDirective, NgxMaskPipe],
  exports: [NgxMaskDirective, NgxMaskPipe],
  providers: [provideEnvironmentNgxMask(maskConfig)],
})
export class PrizmMaskModule {}
