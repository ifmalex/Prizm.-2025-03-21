import { ElementRef, Inject, Injectable, NgZone } from '@angular/core';
import { WA_ANIMATION_FRAME } from '@ng-web-apis/common';
import {
  WA_RESIZE_OBSERVER_SUPPORT,
  WA_RESIZE_OPTION_BOX,
  WaResizeObserverService,
} from '@ng-web-apis/resize-observer';
import { Observable, throwError } from 'rxjs';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  mapTo,
  takeUntil,
  throttleTime,
} from 'rxjs/operators';

import { PrizmDestroyService } from '@prizm-ui/helpers';
import { prizmZoneFree } from '../observables/zone-free';
import { PRIZM_POLLING_TIME } from '../constants/polling-time';

import { PRIZM_EMPTY_ARRAY } from '@prizm-ui/core';

@Injectable()
export class PrizmResizeService extends WaResizeObserverService {
  constructor(
    @Inject(ElementRef) elementRef: ElementRef<HTMLElement>,
    @Inject(NgZone) ngZone: NgZone,
    @Inject(PrizmDestroyService) destroy$: Observable<void>,
    @Inject(WA_RESIZE_OBSERVER_SUPPORT) support: boolean,
    @Inject(WA_RESIZE_OPTION_BOX) box: ResizeObserverBoxOptions,
    @Inject(WA_ANIMATION_FRAME) animationFrame$: Observable<number>
  ) {
    super();

    const resize$: Observable<readonly ResizeObserverEntry[]> = support
      ? this
      : throwError(() => new Error('ResizeObserver is unavailable'));

    return resize$.pipe(
      catchError(() =>
        animationFrame$.pipe(
          throttleTime(PRIZM_POLLING_TIME),
          map(() => `${elementRef.nativeElement.clientWidth} ${elementRef.nativeElement.clientHeight}`),
          distinctUntilChanged(),
          mapTo(PRIZM_EMPTY_ARRAY)
        )
      ),
      debounceTime(0),
      prizmZoneFree(ngZone),
      takeUntil(destroy$)
    );
  }
}
