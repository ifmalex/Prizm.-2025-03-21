import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PrizmPaginatorComponent } from './paginator.component';
import { PrizmButtonComponent } from '../button';

describe('PrizmPaginatorComponent page-size changes', () => {
  let component: PrizmPaginatorComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PrizmPaginatorComponent] }).compileComponents();
    component = TestBed.createComponent(PrizmPaginatorComponent).componentInstance;
    component.totalRecords = 101;
    component.rows = 10;
    component.page = 11;
    component.paginationGenerator();
  });

  it('notifies two-way page bindings when the last page is clamped', () => {
    const pageChange = jest.fn();
    const paginatorChange = jest.fn();
    component.pageChange.subscribe(pageChange);
    component.paginatorChange.subscribe(paginatorChange);
    component.changeRows(50);
    expect(pageChange).toHaveBeenCalledWith(3);
    expect(paginatorChange).toHaveBeenCalledWith({ page: 3, first: 101, rows: 50, pagesCount: 3 });
  });

  it('does not emit pageChange when the current page stays valid', () => {
    component.page = 2;
    const pageChange = jest.fn();
    component.pageChange.subscribe(pageChange);
    component.changeRows(20);
    expect(pageChange).not.toHaveBeenCalled();
  });

  it.each([true, false, undefined])('respects noToFirstPageBtn/noToLastPageBtn = %s', async hidden => {
    const fixture = TestBed.createComponent(PrizmPaginatorComponent);
    fixture.componentInstance.totalRecords = 20;
    fixture.componentInstance.rows = 10;
    fixture.componentInstance.paginatorOptions = {
      noRowsSelector: true,
      noToFirstPageBtn: hidden,
      noToLastPageBtn: hidden,
    };
    fixture.detectChanges(false);
    const icons = fixture.debugElement
      .queryAll(By.directive(PrizmButtonComponent))
      .map(element => (element.componentInstance as PrizmButtonComponent).icon);
    expect(icons.includes('chevrons-double-left')).toBe(!hidden);
    expect(icons.includes('chevrons-double-right')).toBe(!hidden);
    expect(icons).toContain('angle-left');
    expect(icons).toContain('angle-right');
  });

  it.each([1, 2])('disables forward controls only on the last page (page %s)', page => {
    const fixture = TestBed.createComponent(PrizmPaginatorComponent);
    fixture.componentInstance.totalRecords = 20;
    fixture.componentInstance.rows = 10;
    fixture.componentInstance.page = page;
    fixture.componentInstance.paginatorOptions = { noRowsSelector: true };
    fixture.detectChanges(false);
    const controls = fixture.debugElement.queryAll(By.css('button.control_right'));
    expect(controls.length).toBe(2);
    expect(controls.every(control => control.nativeElement.disabled)).toBe(page === 2);
  });
});
