import './input-as-carousel.module.doc-metadata.generated';
import { PrizmActionLabelDirective } from '@prizm-ui/i18n';
import { NgModule } from '@angular/core';
import { PrizmInputCommonModule, PrizmInputTextModule } from '@prizm-ui/components';
import { PrizmInputCarouselInputAsCarouselExampleComponent } from './input-as-carousel.component';

@NgModule({
  imports: [PrizmInputCommonModule, PrizmInputTextModule, PrizmActionLabelDirective],
  declarations: [PrizmInputCarouselInputAsCarouselExampleComponent],
  exports: [PrizmInputCarouselInputAsCarouselExampleComponent],
})
export class PrizmInputAsCarouselExampleModule {}
