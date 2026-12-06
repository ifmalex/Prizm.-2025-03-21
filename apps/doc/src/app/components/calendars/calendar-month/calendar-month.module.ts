import './calendar-month.module.doc-metadata.generated';
import { TuiLink } from '@taiga-ui/core';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { PrizmCalendarMonthComponent } from '@prizm-ui/components';
import { PrizmAddonDocModule, prizmDocGenerateRoutes } from '@prizm-ui/doc';
import { ExampleCalendarMonthComponent } from './calendar-month.component';
import { PrizmMonthExample1Component } from './examples/base/base.component';
import { PrizmMonthExample2Component } from './examples/range/range.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    TuiLink,
    PrizmCalendarMonthComponent,
    PrizmAddonDocModule,
    RouterModule.forChild(prizmDocGenerateRoutes(ExampleCalendarMonthComponent)),
  ],
  declarations: [ExampleCalendarMonthComponent, PrizmMonthExample1Component, PrizmMonthExample2Component],
  exports: [ExampleCalendarMonthComponent],
})
export class ExampleCalendarMonthModule {}
