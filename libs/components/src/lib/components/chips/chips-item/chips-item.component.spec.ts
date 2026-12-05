import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PrizmChipsItemComponent } from './chips-item.component';

@Component({
  imports: [PrizmChipsItemComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `<form (submit)="submitted = true; $event.preventDefault()">
    <prizm-chips-item>Selected item</prizm-chips-item>
  </form>`,
})
class TestHostComponent {
  submitted = false;
}

describe('PrizmChipsItemComponent in a form', () => {
  it('does not expose implicit submit buttons or submit the surrounding form', async () => {
    await TestBed.configureTestingModule({ imports: [TestHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    const buttons: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('button'));
    expect(buttons).toHaveLength(2);
    buttons.forEach(button => {
      expect(button.type).toBe('button');
      button.click();
    });
    expect(fixture.componentInstance.submitted).toBe(false);
  });
});
