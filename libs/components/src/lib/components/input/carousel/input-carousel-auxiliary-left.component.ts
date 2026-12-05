import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { PrizmInputCarousel } from './types';

import { PrizmInputCommonModule } from '../common';

@Component({
  selector: 'prizm-input-carousel-auxiliary-left',
  template: `
    @if (!carousel.lightMode && !carousel.disabled) {
      <button
        [interactive]="true"
        [disabled]="!!carousel.carouselContent?.controlsState?.leftCtrlDisabled"
        (click)="carousel.left()"
        prizmInputIconButton="chevrons-double-left"
      ></button>
    }
    @if (!carousel.disabled) {
      <button
        [interactive]="true"
        [disabled]="!!carousel.carouselContent?.controlsState?.stepleftCtrlDisabled"
        (click)="carousel.stepLeft()"
        prizmInputIconButton="chevron-left"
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
export class PrizmInputCarouselAuxiliaryLeftComponent {
  @Input() carousel!: PrizmInputCarousel;
}
