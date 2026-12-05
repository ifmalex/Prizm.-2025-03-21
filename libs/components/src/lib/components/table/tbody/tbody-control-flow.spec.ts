import { ChangeDetectionStrategy, Component } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Observable, Subject } from 'rxjs';
import { PrizmTableModule } from '../table.module';

interface Row {
  id: number;
  name: string;
}

@Component({
  imports: [PrizmTableModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: ` <table prizmTable>
    <tbody prizmTbody [data]="source">
      <ng-container *prizmRow="let item of rows; trackBy: byId">
        <tr prizmTr>
          <td prizmTd [colspan]="1"><input [attr.data-row]="item.id" [value]="item.name" /></td>
          <td prizmTd [colspan]="1">{{ item.name }}</td>
        </tr>
      </ng-container>
    </tbody>
  </table>`,
})
class TableHost {
  public rows: Row[] = [
    { id: 1, name: 'Alpha' },
    { id: 2, name: 'Beta' },
  ];
  public source: Row[] | Observable<Row[]> = this.rows;
  public byId(_: number, row: Row): number {
    return row.id;
  }
}

describe('table control-flow rendering', () => {
  it('documents Angular view reuse for an in-place key mutation and remounts an immutable replacement', fakeAsync(() => {
    const fixture = TestBed.createComponent(TableHost);
    fixture.detectChanges();
    tick(1);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('[data-row="1"]');
    fixture.componentInstance.rows[0].id = 9;
    fixture.componentInstance.source = [...fixture.componentInstance.rows];
    fixture.detectChanges();
    tick(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-row="9"]')).toBe(input);
    fixture.componentInstance.source = fixture.componentInstance.rows = [{ id: 10, name: 'Replacement' }];
    fixture.detectChanges();
    tick(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-row="10"]')).not.toBe(input);
    expect(input.isConnected).toBe(false);
    fixture.destroy();
  }));

  it('preserves a tracked row, input state and focus when immutable data is reordered', fakeAsync(() => {
    const fixture = TestBed.createComponent(TableHost);
    fixture.detectChanges();
    tick(1);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('[data-row="1"]') as HTMLInputElement;
    expect(input).not.toBeNull();
    input.value = 'draft';
    input.focus();
    fixture.componentInstance.source = fixture.componentInstance.rows = [
      { id: 2, name: 'Beta updated' },
      { id: 1, name: 'Alpha' },
    ];
    fixture.detectChanges();
    tick(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-row="1"]')).toBe(input);
    expect(input.value).toBe('draft');
    expect(document.activeElement).toBe(input);
    expect(fixture.nativeElement.textContent).toContain('Beta updated');
    fixture.componentInstance.source = fixture.componentInstance.rows = [{ id: 2, name: 'Beta updated' }];
    fixture.detectChanges();
    tick(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-row="1"]')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('input')).toHaveLength(1);
    fixture.destroy();
  }));

  it('renders the loading and empty templates without recursive fallback references', fakeAsync(() => {
    const fixture = TestBed.createComponent(TableHost);
    const source = new Subject<Row[]>();
    fixture.componentInstance.source = source;
    fixture.detectChanges();
    tick(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Loading...');
    source.next([]);
    tick(1);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('—');
    expect(fixture.nativeElement.textContent).not.toContain('Loading...');
    expect(fixture.nativeElement.querySelectorAll('input')).toHaveLength(0);
    source.complete();
    fixture.destroy();
  }));
});
