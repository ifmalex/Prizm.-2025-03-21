import './internationalization.module.doc-metadata.generated';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { PrizmButtonComponent, PrizmFileUploadComponent, PrizmToastModule } from '@prizm-ui/components';
import { PrizmAddonDocModule, prizmDocGenerateRoutes } from '@prizm-ui/doc';
import { InternationalizationComponent } from './internationalization.component';
import { PrizmLanguageSwitcherExampleComponent } from './examples/language-switcher/language-switcher-example.component';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { fakeFileUploadProvider } from '../../components/file-upload/interceptor';
import { AsyncPipe } from '@angular/common';

@NgModule({
  providers: [provideHttpClient(withInterceptorsFromDi(), withXhr()), fakeFileUploadProvider],
  exports: [InternationalizationComponent],
  declarations: [InternationalizationComponent, PrizmLanguageSwitcherExampleComponent],
  imports: [
    PrizmAddonDocModule,
    RouterModule.forChild(prizmDocGenerateRoutes(InternationalizationComponent)),
    PrizmFileUploadComponent,
    PrizmToastModule,
    PrizmButtonComponent,
    AsyncPipe,
  ],
})
export class InternationalizationModule {}
