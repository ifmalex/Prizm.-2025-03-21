import { Observable } from 'rxjs';
import { prizmFromMutationObserver$ } from './mutation-observer';
import { prizmElementResized$ } from './rxjs';
import { prizmCreateResizeObservable } from '../browser-api/resize-observer/util';
import { PrizmMutationObserverService } from '../../services/mutation-observer/mutation-observer.service';

describe('server observer helpers', () => {
  it('completes observation without browser constructors and keeps cleanup safe', () => {
    const mutation = Object.getOwnPropertyDescriptor(globalThis, 'MutationObserver');
    const resize = Object.getOwnPropertyDescriptor(globalThis, 'ResizeObserver');
    try {
      Object.defineProperty(globalThis, 'MutationObserver', { configurable: true, value: undefined });
      Object.defineProperty(globalThis, 'ResizeObserver', { configurable: true, value: undefined });
      const element = document.createElement('div');
      let completed = 0;
      const streams: Observable<unknown>[] = [
        prizmFromMutationObserver$(element),
        prizmElementResized$(element),
        prizmCreateResizeObservable(element),
      ];
      for (const stream of streams) {
        stream.subscribe({
          next: () => {
            throw new Error('No DOM observer runs on the server');
          },
          complete: () => completed++,
        });
      }
      expect(completed).toBe(3);
      const service = new PrizmMutationObserverService();
      expect(service.observe(element, () => {})).toBe(service);
      expect(() => service.ngOnDestroy()).not.toThrow();
    } finally {
      if (mutation) Object.defineProperty(globalThis, 'MutationObserver', mutation);
      else Reflect.deleteProperty(globalThis, 'MutationObserver');
      if (resize) Object.defineProperty(globalThis, 'ResizeObserver', resize);
      else Reflect.deleteProperty(globalThis, 'ResizeObserver');
    }
  });
});
