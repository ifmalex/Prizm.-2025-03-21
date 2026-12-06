/* eslint-disable @angular-eslint/component-selector */
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CdkDrag, CdkDropList } from '@angular/cdk/drag-drop';
import { PrizmQueryBuilderComponent } from './query-builder.component';
import { PrizmConditionDefDirective } from './condition-def.directive';

@Component({
  imports: [PrizmQueryBuilderComponent, PrizmConditionDefDirective],
  template: `<prizm-query-builder [expression]="expression"
    ><ng-container *prizmQueryBuilderCondition="let controls">Condition</ng-container></prizm-query-builder
  >`,
})
class DragHost {
  readonly expression = {
    operator: 'AND' as const,
    conditions: [{ field: 'root', operator: 'equals', value: '1' }],
    children: [
      { operator: 'AND' as const, conditions: [{ field: 'nested', operator: 'equals', value: '2' }] },
    ],
  };
}

describe('recursive query-builder drop ownership', () => {
  it('sorts each model collection without moving nested groups across conditions', () => {
    const fixture = TestBed.createComponent(DragHost);
    fixture.detectChanges();
    const lists = fixture.debugElement.queryAll(By.directive(CdkDropList)).map(el => el.injector.get(CdkDropList));
    const drags = fixture.debugElement.queryAll(By.directive(CdkDrag)).map(el => el.injector.get(CdkDrag));
    const [root, nested] = lists;
    const [, condition, group] = drags;
    expect(root.sortPredicate(0, condition, root)).toBe(true);
    expect(root.sortPredicate(1, condition, root)).toBe(false);
    expect(root.sortPredicate(0, group, root)).toBe(false);
    expect(root.sortPredicate(1, group, root)).toBe(true);
    expect(nested.sortPredicate(0, condition, nested)).toBe(true);
    expect(nested.sortPredicate(1, group, nested)).toBe(true);
    fixture.destroy();
  });
  it('associates each drag with its real parent list using public list registration', () => {
    const fixture = TestBed.createComponent(DragHost);
    fixture.detectChanges();
    const lists = fixture.debugElement
      .queryAll(By.directive(CdkDropList))
      .map(el => el.injector.get(CdkDropList));
    const drags = fixture.debugElement.queryAll(By.directive(CdkDrag)).map(el => el.injector.get(CdkDrag));
    expect(lists).toHaveLength(2);
    expect(lists.every(list => list.hasAnchor)).toBe(true);
    expect(drags).toHaveLength(4);
    expect(drags[0].dropContainer).toBeNull();
    expect(drags[1].dropContainer).toBe(lists[0]);
    expect(drags[2].dropContainer).toBe(lists[0]);
    expect(drags[3].dropContainer).toBe(lists[1]);
    expect(lists[0].getSortedItems()).toEqual([drags[1], drags[2]]);
    expect(lists[1].getSortedItems()).toEqual([drags[3]]);
    expect(lists[1].enterPredicate(drags[2], lists[1])).toBe(false);
    expect(lists[0].enterPredicate(drags[3], lists[0])).toBe(true);
    fixture.destroy();
  });
  it('tracks pointer events only during a drag and releases the window listeners', () => {
    const fixture = TestBed.createComponent(DragHost);
    fixture.detectChanges();
    const drag = fixture.debugElement.queryAll(By.directive(CdkDrag))[1].injector.get(CdkDrag);
    const added = jest.spyOn(window, 'addEventListener');
    const removed = jest.spyOn(window, 'removeEventListener');
    const event = new MouseEvent('mousemove', { clientX: 100, clientY: 100 });
    try {
      drag.started.emit({ source: drag, event });
      expect(added).toHaveBeenCalledWith(
        'mousemove',
        expect.any(Function),
        expect.objectContaining({ capture: true })
      );
      drag.ended.emit({ source: drag, event, distance: { x: 0, y: 0 }, dropPoint: { x: 100, y: 100 } });
      expect(removed).toHaveBeenCalledWith(
        'mousemove',
        expect.any(Function),
        expect.objectContaining({ capture: true })
      );
      expect(removed).toHaveBeenCalledWith(
        'touchmove',
        expect.any(Function),
        expect.objectContaining({ capture: true })
      );
    } finally {
      fixture.destroy();
      added.mockRestore();
      removed.mockRestore();
    }
  });
});
