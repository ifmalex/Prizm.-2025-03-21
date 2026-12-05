import { TestBed } from '@angular/core/testing';
import { PRIZM_ACTIVE_ELEMENT } from './active-element';

describe('active element without an animation engine', () => {
  it('resolves the removal token and emits real focus changes', () => {
    const values: (EventTarget | null)[] = [];
    const button = document.createElement('button');
    document.body.appendChild(button);
    const subscription = TestBed.inject(PRIZM_ACTIVE_ELEMENT).subscribe(value => values.push(value));
    button.focus();
    expect(values[values.length - 1]).toBe(button);
    button.blur();
    expect(values[values.length - 1]).toBeNull();
    subscription.unsubscribe();
    button.remove();
  });
});
