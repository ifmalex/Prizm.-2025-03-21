import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { WA_USER_AGENT } from '@ng-web-apis/common';
import { PrizmDestroyService } from '@prizm-ui/helpers';
import { Subject } from 'rxjs';
import { PrizmResizeService } from '../../../services/resize.service';
import { PrizmProgressColorSegmentsDirective } from './progress-color-segments.directive';

@Component({
  standalone: true,
  imports: [PrizmProgressColorSegmentsDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<progress prizmProgressBar [prizmProgressColorSegments]="colors"></progress>`,
})
class TestHostComponent {
  colors = ['red', 'blue'];
}

describe('PrizmProgressColorSegmentsDirective host style', () => {
  it('updates the CSS gradient on resize and releases its subscription', async () => {
    const resize = new Subject<readonly ResizeObserverEntry[]>();
    TestBed.overrideDirective(PrizmProgressColorSegmentsDirective, {
      set: { providers: [PrizmDestroyService, { provide: PrizmResizeService, useValue: resize }] },
    });
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [{ provide: WA_USER_AGENT, useValue: 'Chrome/140.0.0.0' }],
      errorOnUnknownProperties: true,
    }).compileComponents();
    const fixture = TestBed.createComponent(TestHostComponent);
    const progress = fixture.nativeElement.querySelector('progress') as HTMLProgressElement;
    Object.defineProperty(progress, 'offsetWidth', { configurable: true, value: 100 });
    fixture.detectChanges();
    resize.next([]);
    fixture.detectChanges();
    const gradient = progress.style.getPropertyValue('--prizm-progress-color');
    expect(gradient).toContain('red 0px 50px');
    expect(gradient).toContain('blue 50px 100px');
    fixture.destroy();
    expect(resize.observers).toHaveLength(0);
  });
});
