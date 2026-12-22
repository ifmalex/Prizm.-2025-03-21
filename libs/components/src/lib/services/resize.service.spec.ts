import { ElementRef } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { WA_ANIMATION_FRAME } from '@ng-web-apis/common';
import { WA_RESIZE_OBSERVER_SUPPORT } from '@ng-web-apis/resize-observer';
import { PrizmDestroyService } from '@prizm-ui/helpers';
import { Subject } from 'rxjs';
import { PrizmResizeService } from './resize.service';

describe('PrizmResizeService without native ResizeObserver', () => {
  it('uses frame polling and releases its subscription when destroyed', fakeAsync(() => {
    const frames = new Subject<number>();
    TestBed.configureTestingModule({
      providers: [
        PrizmResizeService,
        PrizmDestroyService,
        { provide: ElementRef, useValue: new ElementRef(document.createElement('div')) },
        { provide: WA_RESIZE_OBSERVER_SUPPORT, useValue: false },
        { provide: WA_ANIMATION_FRAME, useValue: frames },
      ],
    });
    const changed = jest.fn();
    const completed = jest.fn();
    TestBed.inject(PrizmResizeService).subscribe({ next: changed, complete: completed });
    frames.next(1);
    tick(1);
    expect(changed).toHaveBeenCalledWith([]);
    TestBed.inject(PrizmDestroyService).ngOnDestroy();
    expect(completed).toHaveBeenCalledTimes(1);
    expect(frames.observers).toHaveLength(0);
    tick(100);
  }));
});
