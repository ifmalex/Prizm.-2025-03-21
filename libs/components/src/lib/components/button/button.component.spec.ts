import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PrizmButtonComponent } from './button.component';

@Component({
  imports: [PrizmButtonComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<button prizmButton [tabindex]="tabIndex" [disabled]="disabled">Action</button>`,
})
class TestHostComponent {
  tabIndex: number | null = -1;
  disabled = false;
}

describe('PrizmButtonComponent tab order', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let button: HTMLButtonElement;

  beforeEach(() => {
    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    button = fixture.nativeElement.querySelector('button');
  });

  it('respects an explicit negative tabindex', () => {
    expect(button.tabIndex).toBe(-1);
  });

  it('updates the tab order when the input changes', () => {
    fixture.componentInstance.tabIndex = 2;
    fixture.detectChanges();
    expect(button.tabIndex).toBe(2);
  });

  it('uses the default tab order when the input is cleared', () => {
    fixture.componentInstance.tabIndex = null;
    fixture.detectChanges();
    expect(button.tabIndex).toBe(0);
  });

  it('keeps disabled buttons outside the tab order', () => {
    fixture.componentInstance.tabIndex = 2;
    fixture.componentInstance.disabled = true;
    fixture.detectChanges();
    expect(button.tabIndex).toBe(-1);
  });
});
