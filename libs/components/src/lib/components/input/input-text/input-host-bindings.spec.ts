import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PrizmCheckedDirective } from '../../../directives/checked/checked.directive';
import { PrizmInputBlockComponent } from './input-block.component';

@Component({
  standalone: true,
  imports: [PrizmCheckedDirective, PrizmInputBlockComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<input [prizmChecked]="checked" (prizmCheckedChange)="changed($event)" />
    <div prizmInput [disabled]="disabled"></div>`,
})
class TestHostComponent {
  checked: boolean | null = null;
  disabled = true;
  changed = jest.fn();
}

describe('input host bindings', () => {
  it('reads checked state from the host and clears indeterminate state', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      errorOnUnknownProperties: true,
    }).compileComponents();
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.indeterminate).toBe(true);
    input.checked = true;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(input.indeterminate).toBe(false);
    expect(fixture.componentInstance.changed).toHaveBeenCalledWith(true);
  });

  it('keeps the inherited disabled host property on an input block', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      errorOnUnknownProperties: true,
    }).compileComponents();
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    const block = fixture.nativeElement.querySelector('div') as HTMLDivElement & { disabled: boolean };
    expect(block.disabled).toBe(true);
    fixture.componentInstance.disabled = false;
    fixture.detectChanges();
    expect(block.disabled).toBe(false);
  });
});
