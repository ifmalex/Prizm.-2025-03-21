import { DOCUMENT } from '@angular/common';
import { ViewportRuler } from '@angular/cdk/scrolling';
import { DragDrop, DragDropRegistry, DropListRef } from '@angular/cdk/drag-drop';
import { ElementRef, Injectable, NgZone, inject } from '@angular/core';
import { PrizmQueryBuilderDropListRef } from './drop-list-ref';

/**
 * Produces `PrizmQueryBuilderDropListRef` over regular `DropListRef`
 * @see {@link PrizmQueryBuilderDropListRef}
 */
@Injectable({ providedIn: 'root' })
export class PrizmQueryBuilderDragDrop extends DragDrop {
  private readonly registry = inject(DragDropRegistry);
  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly viewport = inject(ViewportRuler);

  public override createDropList<T = any>(element: ElementRef<HTMLElement> | HTMLElement): DropListRef<T> {
    return new PrizmQueryBuilderDropListRef<T>(
      element,
      this.registry,
      this.document,
      this.zone,
      this.viewport
    );
  }
}
