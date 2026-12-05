import { ANIMATION_MODULE_TYPE, ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PrizmCollapseDirective } from './collapse.directive';

@Component({
  imports: [PrizmCollapseDirective],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<div [prizmCollapse]="collapsed"><input /></div>',
})
class CollapseHost {
  public collapsed = false;
}

function animation(): Animation {
  let reject!: (reason: Error) => void;
  const finished = new Promise<Animation>((_, fail) => {
    reject = fail;
  });
  return { finished, cancel: jest.fn(() => reject(new Error('cancelled'))) } as unknown as Animation;
}

describe('PrizmCollapseDirective native lifecycle', () => {
  it('preserves projected input state and cancels interrupted and destroyed animations', async () => {
    const fixture = TestBed.createComponent(CollapseHost);
    fixture.detectChanges();
    const element = fixture.nativeElement.querySelector('div') as HTMLElement;
    const input = element.querySelector('input')!;
    input.value = 'draft';
    const closing = animation();
    const opening = animation();
    const animate = jest.fn().mockReturnValueOnce(closing).mockReturnValueOnce(opening);
    Object.defineProperty(element, 'animate', { value: animate });

    fixture.componentInstance.collapsed = true;
    fixture.detectChanges();
    expect(element.style.height).toBe('0px');
    fixture.componentInstance.collapsed = false;
    fixture.detectChanges();
    expect(closing.cancel).toHaveBeenCalledTimes(1);
    expect(element.style.height).toBe('auto');
    expect(element.querySelector('input')).toBe(input);
    expect(input.value).toBe('draft');
    fixture.destroy();
    expect(opening.cancel).toHaveBeenCalledTimes(1);
    await Promise.resolve();
  });

  it('honors NoopAnimations while still applying the final height', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: ANIMATION_MODULE_TYPE, useValue: 'NoopAnimations' }],
    });
    const fixture = TestBed.createComponent(CollapseHost);
    fixture.detectChanges();
    const element = fixture.nativeElement.querySelector('div') as HTMLElement;
    const animate = jest.fn();
    Object.defineProperty(element, 'animate', { value: animate });
    fixture.componentInstance.collapsed = true;
    fixture.detectChanges();
    expect(element.style.height).toBe('0px');
    expect(animate).not.toHaveBeenCalled();
    fixture.destroy();
  });
});
