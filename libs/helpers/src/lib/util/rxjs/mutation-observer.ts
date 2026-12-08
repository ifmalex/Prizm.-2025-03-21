import { Observable } from 'rxjs';

export function prizmFromMutationObserver$(
  target: HTMLElement,
  config?: MutationObserverInit
): Observable<MutationRecord[]> {
  return new Observable(observer => {
    if (typeof MutationObserver === 'undefined') {
      observer.complete();
      return;
    }
    const mutation = new MutationObserver((mutations, instance) => {
      observer.next(mutations);
    });
    mutation.observe(target, config);

    return () => {
      mutation.disconnect();
    };
  });
}
