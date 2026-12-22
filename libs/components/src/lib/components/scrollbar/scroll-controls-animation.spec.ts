import { ANIMATION_MODULE_TYPE } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { WA_ANIMATION_FRAME } from '@ng-web-apis/common';
import { EMPTY } from 'rxjs';
import { PRIZM_ANIMATION_OPTIONS } from '../../tokens/animation-options';
import { PrizmScrollControlsComponent } from './scroll-controls.component';

describe('scrollbar native animation configuration', () => {
  it.each(['BrowserAnimations', 'NoopAnimations'])('preserves timing tokens with %s', mode => {
    TestBed.configureTestingModule({
      providers: [
        { provide: WA_ANIMATION_FRAME, useValue: EMPTY },
        { provide: ANIMATION_MODULE_TYPE, useValue: mode },
        { provide: PRIZM_ANIMATION_OPTIONS, useValue: { params: { duration: 120 }, delay: 250 } },
      ],
    });
    const fixture = TestBed.createComponent(PrizmScrollControlsComponent);
    fixture.detectChanges();
    const style = (fixture.nativeElement as HTMLElement).style;
    expect(style.getPropertyValue('--prizm-animation-duration')).toBe(
      mode === 'NoopAnimations' ? '0ms' : '120ms'
    );
    expect(style.getPropertyValue('--prizm-animation-delay')).toBe(
      mode === 'NoopAnimations' ? '0ms' : '250ms'
    );
    fixture.destroy();
  });
});
