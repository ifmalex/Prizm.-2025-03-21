import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PrizmCheckboxComponent } from './checkbox.component';

@Component({
  imports: [ReactiveFormsModule, PrizmCheckboxComponent],
  template: ` <prizm-checkbox [formControl]="control">Accept terms</prizm-checkbox>
    <prizm-checkbox [indeterminate]="true">Select all</prizm-checkbox>`,
})
class Host {
  readonly control = new FormControl(false);
}

it('exposes checked and mixed state, and emits once for keyboard interaction', () => {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const checkbox = fixture.nativeElement.querySelector('prizm-checkbox') as HTMLElement;
  const mixed = fixture.nativeElement.querySelectorAll('prizm-checkbox')[1] as HTMLElement;
  const changed = jest.fn();
  fixture.componentInstance.control.valueChanges.subscribe(changed);
  expect(checkbox.getAttribute('role')).toBe('checkbox');
  expect(checkbox.getAttribute('aria-checked')).toBe('false');
  expect(mixed.getAttribute('aria-checked')).toBe('mixed');
  checkbox.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
  fixture.detectChanges();
  expect(checkbox.getAttribute('aria-checked')).toBe('true');
  expect(fixture.componentInstance.control.value).toBe(true);
  expect(fixture.componentInstance.control.touched).toBe(true);
  expect(changed).toHaveBeenCalledTimes(1);
  fixture.destroy();
});

it('reflects form disabled state and rejects user changes while disabled', () => {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const control = fixture.componentInstance.control;
  const checkbox = fixture.nativeElement.querySelector('prizm-checkbox') as HTMLElement;
  control.disable();
  fixture.detectChanges();
  const changed = jest.fn();
  control.valueChanges.subscribe(changed);
  expect(checkbox.getAttribute('aria-disabled')).toBe('true');
  expect(checkbox.hasAttribute('tabindex')).toBe(false);
  checkbox.click();
  fixture.detectChanges();
  expect(control.value).toBe(false);
  expect(changed).not.toHaveBeenCalled();
  control.enable();
  fixture.detectChanges();
  expect(checkbox.getAttribute('aria-disabled')).toBe('false');
  expect(checkbox.getAttribute('tabindex')).toBe('0');
  fixture.destroy();
});
