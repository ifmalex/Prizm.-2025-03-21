import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { PrizmTime } from '../../../@core/date-time/time';
import { PrizmInputCommonModule } from '../common';
import { PrizmInputLayoutTimeComponent } from './input-layout-time.component';

@Component({
  imports: [ReactiveFormsModule, PrizmInputCommonModule, PrizmInputLayoutTimeComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<prizm-input-layout>
    <prizm-input-layout-time [formControl]="control" [strict]="true" [items]="items" />
  </prizm-input-layout>`,
})
class TestHostComponent {
  control = new FormControl(new PrizmTime(12, 0));
  items = [new PrizmTime(12, 0), new PrizmTime(13, 0)];
}

describe('PrizmInputLayoutTimeComponent strict correction', () => {
  let component: PrizmInputLayoutTimeComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges(false);
    component = fixture.debugElement.query(By.directive(PrizmInputLayoutTimeComponent)).componentInstance;
  });

  it('corrects the displayed time even if the nearest value equals the current model', () => {
    component.nativeValue = '12:01';
    component.onValueChange('12:01');
    expect(component.nativeValue).toBe('12:00');
  });

  it('reapplies correction after the user edits the corrected time again', () => {
    component.onValueChange('12:01');
    component.nativeValue = '12:02';
    component.onValueChange('12:02');
    expect(component.nativeValue).toBe('12:00');
  });

  it('does not throw when no time items are configured', () => {
    component.items = [];
    expect(() => component.onValueChange('12:01')).not.toThrow();
    expect(component.nativeValue).toBe('12:01');
  });
});
