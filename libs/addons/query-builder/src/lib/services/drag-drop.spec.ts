import { DragDropRegistry } from '@angular/cdk/drag-drop';
import { TestBed } from '@angular/core/testing';
import { PrizmQueryBuilderDragDrop } from './drag-drop';
import { PrizmQueryBuilderDropListRef } from './drop-list-ref';

describe('PrizmQueryBuilderDragDrop', () => {
  it('creates and disposes a custom drop list using injected CDK services', () => {
    const registry = TestBed.inject(DragDropRegistry);
    const register = jest.spyOn(registry, 'registerDropContainer');
    const remove = jest.spyOn(registry, 'removeDropContainer');
    const element = document.createElement('div');
    const ref = TestBed.inject(PrizmQueryBuilderDragDrop).createDropList(element);

    expect(ref).toBeInstanceOf(PrizmQueryBuilderDropListRef);
    expect(ref.element).toBe(element);
    expect(register).toHaveBeenCalledWith(ref);
    ref.dispose();
    expect(remove).toHaveBeenCalledWith(ref);
  });
});
