/* eslint-disable @angular-eslint/component-selector */
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PrizmCurrentIndexDirective } from './current-index.directive';

@Component({
  imports: [PrizmCurrentIndexDirective],
  template: '<div>@for (item of items(); track item) { <span prizmCurrentIndex>{{ item }}</span> }</div>',
})
class IndexHost {
  public readonly items = signal([1, 2]);
}

describe('current index and length', () => {
  it('distinguishes length from the last index and follows reordered DOM nodes', async () => {
    const fixture = TestBed.createComponent(IndexHost);
    fixture.detectChanges();
    const first = fixture.debugElement
      .queryAll(By.directive(PrizmCurrentIndexDirective))[0]
      .injector.get(PrizmCurrentIndexDirective);
    expect(first.index).toBe(0);
    expect(first.lastIndex).toBe(1);
    expect(first.length).toBe(2);
    fixture.componentInstance.items.set([2, 1, 3]);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(first.index).toBe(1);
    expect(first.lastIndex).toBe(2);
    expect(first.length).toBe(3);
    expect(first.isFirst).toBe(false);
    expect(first.isLast).toBe(false);
    fixture.destroy();
  });
});
