import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'prizm-paginator-infinite-example',
    templateUrl: './paginator-infinite-example.component.html',
    styleUrls: ['./paginator-infinite-example.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class PaginatorInfiniteExampleComponent {
  public disabled = false;
}
