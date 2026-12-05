import { Component, ViewEncapsulation, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'prizm-tree-active-color-example',
  templateUrl: './tree-active-color-example.component.html',
  styles: [
    `
      prizm-tree-item.active > .prizm-tree-item__main {
        background: var(--prizm-table-fill-row-active);
        color: var(--prizm-text-icon-primary);
      }
    `,
  ],
  encapsulation: ViewEncapsulation.ShadowDom,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TreeActiveColorExampleComponent {}
