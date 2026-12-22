import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WA_INTERSECTION_ROOT_MARGIN } from '@ng-web-apis/intersection-observer';
import { PrizmTableModule } from '../table.module';

@Component({
  imports: [PrizmTableModule],
  template: '<table prizmTable><thead prizmThead></thead></table>',
})
class TableHost {}

describe('table intersection observers', () => {
  it('keeps the table and sticky header margins local to their own injectors', () => {
    TestBed.configureTestingModule({
      imports: [TableHost],
      providers: [{ provide: WA_INTERSECTION_ROOT_MARGIN, useValue: '5px' }],
    });
    const fixture = TestBed.createComponent(TableHost);
    fixture.detectChanges();
    const margin = (selector: string) =>
      fixture.debugElement.query(By.css(selector)).injector.get(WA_INTERSECTION_ROOT_MARGIN);
    expect(margin('table')).toBe('10000px 10000px 10000px 0px');
    expect(margin('thead')).toBe('0px 10000px 10000px 10000px');
    expect(TestBed.inject(WA_INTERSECTION_ROOT_MARGIN)).toBe('5px');
  });
});
