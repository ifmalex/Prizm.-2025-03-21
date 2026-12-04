import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PrizmOverlayControl } from './overlay-control';

describe('PrizmOverlayControl scrolling', () => {
  it('repositions on non-bubbling scroll events from nested containers', fakeAsync(() => {
    const control = TestBed.runInInjectionContext(() => new PrizmOverlayControl());
    Object.assign(control, {
      zid: 'nested-scroll-test',
      config: { listenWindowEvents: true, windowResizeCallback: jest.fn() },
    });
    const recalculate = jest.spyOn(control, 'reCalculatePositions');
    const container = document.createElement('div');
    document.body.appendChild(container);
    const subscription = control.onWindowResize().subscribe();
    container.dispatchEvent(new Event('scroll', { bubbles: false }));
    tick(25);
    expect(recalculate).toHaveBeenCalledTimes(1);
    subscription.unsubscribe();
    container.remove();
    control.destroy();
  }));

  it('removes the nested scroll listener when the subscription ends', fakeAsync(() => {
    const control = TestBed.runInInjectionContext(() => new PrizmOverlayControl());
    Object.assign(control, {
      zid: 'unsubscribed-scroll-test',
      config: { listenWindowEvents: true, windowResizeCallback: jest.fn() },
    });
    const recalculate = jest.spyOn(control, 'reCalculatePositions');
    const container = document.createElement('div');
    document.body.appendChild(container);
    const subscription = control.onWindowResize().subscribe();
    subscription.unsubscribe();
    container.dispatchEvent(new Event('scroll', { bubbles: false }));
    tick(25);
    expect(recalculate).not.toHaveBeenCalled();
    container.remove();
    control.destroy();
  }));
});
