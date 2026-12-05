import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { PrizmDay } from '../../../@core/date-time/day';
import { PrizmTime } from '../../../@core/date-time/time';
import { PrizmInputCommonModule } from '../common';
import { PrizmInputLayoutDateTimeComponent } from './input-layout-date-time.component';

@Component({
  imports: [ReactiveFormsModule, PrizmInputCommonModule, PrizmInputLayoutDateTimeComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<prizm-input-layout>
    <prizm-input-layout-date-time [formControl]="control" [timeMode]="mode" />
  </prizm-input-layout>`,
})
class TestHostComponent {
  mode: 'HH:MM' | 'HH:MM:SS' | 'HH:MM:SS.MSS' = 'HH:MM:SS';
  control = new FormControl<[PrizmDay | null, PrizmTime | null] | null>([
    new PrizmDay(2025, 0, 1),
    new PrizmTime(12, 30, 0, 0),
  ]);
}

describe('PrizmInputLayoutDateTimeComponent value synchronization', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let component: PrizmInputLayoutDateTimeComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHostComponent] }).compileComponents();
    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges(false);
    component = fixture.debugElement.query(By.directive(PrizmInputLayoutDateTimeComponent)).componentInstance;
  });

  it('preserves zero seconds after selecting a date', () => {
    component.onDayClick(new PrizmDay(2025, 0, 2));
    expect(component.nativeValue$$.value[1]).toBe('12:30:00');
    expect(component.focusableElement?.values[1]).toBe('12:30:00');
  });

  it('preserves zero milliseconds after editing time', () => {
    fixture.componentInstance.mode = 'HH:MM:SS.MSS';
    fixture.detectChanges(false);
    component.onTimeValueChange('12:31:00.000');
    expect(component.nativeValue$$.value[1]).toBe('12:31:00.000');
    expect(component.focusableElement?.values[1]).toBe('12:31:00.000');
  });

  it('emits a selected value once even when the dropdown then closes', () => {
    fixture.componentInstance.mode = 'HH:MM';
    fixture.detectChanges(false);
    const changed = jest.fn();
    fixture.componentInstance.control.valueChanges.subscribe(changed);
    component.onDayClick(new PrizmDay(2025, 0, 2));
    component.onOpenChange(false);
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('allows clearing a previously selected value', () => {
    component.clear(new MouseEvent('click'));
    expect(fixture.componentInstance.control.value).toBeNull();
  });

  it('rounds manually entered time to the nearest configured item in strict mode', () => {
    component.timeStrict = true;
    component.timeItems = [new PrizmTime(12, 0), new PrizmTime(13, 0)];
    component.onTimeValueChange('12:01:00');
    expect(component.nativeValue$$.value[1]).toBe('12:00:00');
    expect(fixture.componentInstance.control.value?.[1]?.hours).toBe(12);
    expect(fixture.componentInstance.control.value?.[1]?.minutes).toBe(0);
  });

  it('accepts a complete time when the strict list is empty', () => {
    component.timeStrict = true;
    component.timeItems = [];
    expect(() => component.onTimeValueChange('12:01:00')).not.toThrow();
    expect(component.nativeValue$$.value[1]).toBe('12:01:00');
  });

  it('does not re-emit an unchanged value after closing the dropdown', () => {
    fixture.componentInstance.mode = 'HH:MM';
    fixture.detectChanges(false);
    const changed = jest.fn();
    fixture.componentInstance.control.valueChanges.subscribe(changed);
    component.onTimeValueChange('12:31');
    component.onOpenChange(false);
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('commits pending values to a control configured with updateOn blur', fakeAsync(() => {
    fixture.componentInstance.control = new FormControl<[PrizmDay | null, PrizmTime | null] | null>(
      [new PrizmDay(2025, 0, 1), new PrizmTime(12, 30)],
      { updateOn: 'blur' }
    );
    fixture.detectChanges(false);
    const changed = jest.fn();
    fixture.componentInstance.control.valueChanges.subscribe(changed);
    const input: HTMLInputElement = fixture.nativeElement.querySelector('.input-main');
    input.focus();
    component.onDateValueChange('02.01.2025');
    expect(changed).not.toHaveBeenCalled();
    input.blur();
    tick();
    expect(changed).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.control.touched).toBe(true);
  }));
});
