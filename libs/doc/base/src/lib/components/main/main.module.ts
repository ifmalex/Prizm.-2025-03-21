import './main.module.doc-metadata.generated';
import { TuiSwitch } from '@taiga-ui/kit';
import { provideEventPlugins } from '@taiga-ui/event-plugins';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TuiRoot, TuiAlert, TuiDialog } from '@taiga-ui/core';
import { PrizmDocHeaderComponent } from '../../internal/header/header.component';
import { PrizmDocNavigationModule } from '../navigation/navigation.module';
import { PrizmDocMainComponent } from './main.component';
import { PrizmLifecycleDirective } from '@prizm-ui/components';
import { PrizmThemeModule } from '@prizm-ui/theme';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    PrizmLifecycleDirective,
    PrizmThemeModule,
    TuiSwitch,
    PrizmDocHeaderComponent,
    TuiRoot,
    TuiDialog,
    TuiAlert,
    PrizmDocNavigationModule,
  ],
  declarations: [PrizmDocMainComponent],
  exports: [PrizmDocMainComponent],
  providers: [provideEventPlugins()],
})
export class PrizmDocMainModule {}
