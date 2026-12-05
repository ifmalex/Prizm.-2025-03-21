import { DOCUMENT, inject, InjectionToken } from '@angular/core';
import { Observable, timer } from 'rxjs';
import { mapTo, share, startWith, switchMap } from 'rxjs/operators';

export const PRIZM_REMOVED_ELEMENT = new InjectionToken<Observable<Element | null>>(
  `Element currently being removed by AnimationEngine`,
  {
    factory: (): Observable<Element | null> => {
      const documentRef = inject(DOCUMENT);
      const element$ = new Observable<Element>(subscriber => {
        const Observer = documentRef.defaultView?.MutationObserver;
        if (!Observer) return;
        const observer = new Observer(records => {
          for (const record of records) {
            record.removedNodes.forEach(node => {
              if (node.nodeType === 1) subscriber.next(node as Element);
            });
          }
        });
        observer.observe(documentRef, { childList: true, subtree: true });
        return () => observer.disconnect();
      });

      return element$.pipe(
        startWith(null),
        switchMap(element => timer(0).pipe(mapTo(null), startWith(element))),
        share()
      );
    },
  }
);
