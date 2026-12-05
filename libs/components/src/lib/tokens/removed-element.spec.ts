import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PRIZM_REMOVED_ELEMENT } from './removed-element';

describe('PRIZM_REMOVED_ELEMENT optional injection', () => {
  it('emits null without requiring an animation engine', fakeAsync(() => {
    const values: (Element | null)[] = [];
    const subscription = TestBed.inject(PRIZM_REMOVED_ELEMENT).subscribe(value => values.push(value));
    expect(values).toEqual([null]);
    tick(0);
    expect(values).toEqual([null, null]);
    subscription.unsubscribe();
  }));

  it('observes native DOM removal and disconnects after the last subscriber leaves', async () => {
    const disconnect = jest.spyOn(MutationObserver.prototype, 'disconnect');
    const values: (Element | null)[] = [];
    const element = document.createElement('div');
    document.body.appendChild(element);
    const subscription = TestBed.inject(PRIZM_REMOVED_ELEMENT).subscribe(value => values.push(value));
    element.remove();
    await Promise.resolve();
    expect(values).toContain(element);
    await new Promise(resolve => setTimeout(resolve, 1));
    expect(values[values.length - 1]).toBeNull();
    subscription.unsubscribe();
    expect(disconnect).toHaveBeenCalledTimes(1);
    disconnect.mockRestore();
  });
});
