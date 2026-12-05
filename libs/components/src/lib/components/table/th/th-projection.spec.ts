import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PrizmTableModule } from '../table.module';

@Component({
  imports: [PrizmTableModule],
  template: ` <table prizmTable>
    <thead>
      <tr prizmThGroup>
        <th prizmTh>Plain heading</th>
        <th prizmTh [sortable]="true" *prizmHead="'name'">Sortable heading</th>
      </tr>
    </thead>
  </table>`,
})
class Host {}

it('projects plain and sortable table headings exactly once', fakeAsync(() => {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  tick(10);
  fixture.detectChanges();
  const headings = [...fixture.nativeElement.querySelectorAll('th')].map((th: any) => th.textContent.trim());
  expect(headings).toEqual(['Plain heading', 'Sortable heading']);
  fixture.destroy();
}));
