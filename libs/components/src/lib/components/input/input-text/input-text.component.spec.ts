import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { PrizmInputTextComponent } from './input-text.component';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, PrizmInputTextComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<input prizmInput /><input prizmInput [formControl]="control" />`,
})
class TestHostComponent {
  readonly control = new FormControl<number | null>(42);
}

describe('PrizmInputTextComponent values after the TypeScript upgrade', () => {
  it('reads the native string when no form control is attached', async () => {
    await TestBed.configureTestingModule({ imports: [TestHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    const input = fixture.debugElement.queryAll(By.directive(PrizmInputTextComponent))[0];
    input.nativeElement.value = 'native text';
    expect(input.componentInstance.value).toBe('native text');
  });

  it('preserves numeric and null form values without converting them to strings', async () => {
    await TestBed.configureTestingModule({ imports: [TestHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    const input = fixture.debugElement.queryAll(By.directive(PrizmInputTextComponent))[1];
    expect(input.nativeElement.value).toBe('42');
    expect(input.componentInstance.value).toBe(42);
    fixture.componentInstance.control.setValue(null);
    expect(input.componentInstance.value).toBeNull();
  });
});
