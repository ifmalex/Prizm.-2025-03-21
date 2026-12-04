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
});
