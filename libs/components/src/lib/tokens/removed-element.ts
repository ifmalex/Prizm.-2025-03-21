import { ɵAnimationEngine } from '@angular/animations/browser';
import { inject, InjectionToken } from '@angular/core';
import { BehaviorSubject, Observable, timer } from 'rxjs';
import { mapTo, share, startWith, switchMap } from 'rxjs/operators';

export const PRIZM_REMOVED_ELEMENT = new InjectionToken<Observable<Element | null>>(
  `Element currently being removed by AnimationEngine`,
  {
    factory: (): Observable<Element | null> => {
      // eslint-disable-next-line @typescript-eslint/no-empty-function
      const stub = { onRemovalComplete: (): void => {} };
      const element$ = new BehaviorSubject<Element | null>(null);
      const engine = inject(ɵAnimationEngine, { optional: true }) ?? stub;
      const { onRemovalComplete = stub.onRemovalComplete } = engine;

      engine.onRemovalComplete = (element, context): void => {
        element$.next(element);
        onRemovalComplete(element, context);
      };

      return element$.pipe(
        switchMap(element => timer(0).pipe(mapTo(null), startWith(element))),
        share()
      );
    },
  }
);
