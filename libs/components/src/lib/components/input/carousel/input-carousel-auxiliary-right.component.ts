import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { PrizmInputCarousel } from './types';

import { PrizmInputCommonModule } from '../common';

@Component({
  selector: 'prizm-input-carousel-auxiliary-right',
  template: `
    @if (!carousel.disabled) {
      <button
        [interactive]="true"
        [disabled]="!!carousel.carouselContent?.controlsState?.stepRightCtrlDisabled"
        (click)="carousel.stepRight()"
        prizmInputIconButton="chevron-right"
      ></button>
    }
    @if (!carousel.disabled && !carousel.lightMode) {
      <button
        [interactive]="true"
        [disabled]="!!carousel.carouselContent?.controlsState?.rightCtrlDisabled"
        (click)="carousel.right()"
        prizmInputIconButton="chevrons-double-right"
      ></button>
    }
  `,
  styles: [
    `
      :host {
        display: flex;
        align-items: center;
        height: 100%;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [PrizmInputCommonModule],
})
export class PrizmInputCarouselAuxiliaryRightComponent {
  @Input() carousel!: PrizmInputCarousel;
}
