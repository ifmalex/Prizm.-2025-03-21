import {
  AfterViewInit,
  ANIMATION_MODULE_TYPE,
  Directive,
  ElementRef,
  inject,
  Input,
  OnDestroy,
  Renderer2,
} from '@angular/core';
import { prizmPrefersReducedMotion } from './native';

/** Animates intrinsic content height without adding a wrapper or destroying projected content. */
@Directive({ selector: '[prizmCollapse]', standalone: true })
export class PrizmCollapseDirective implements AfterViewInit, OnDestroy {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly renderer = inject(Renderer2);
  private readonly disabled = inject(ANIMATION_MODULE_TYPE, { optional: true }) === 'NoopAnimations';
  private initialized = false;
  private collapsed = false;
  private animation: Animation | null = null;

  @Input()
  public set prizmCollapse(collapsed: boolean) {
    if (this.initialized && collapsed === this.collapsed) return;
    this.collapsed = collapsed;
    const view = this.element.ownerDocument.defaultView;
    const previousHeight = view?.getComputedStyle(this.element).height ?? '0px';
    this.animation?.cancel();
    this.animation = null;
    this.renderer.setStyle(this.element, 'height', collapsed ? '0px' : 'auto');

    if (
      !this.initialized ||
      this.disabled ||
      prizmPrefersReducedMotion(this.element) ||
      typeof this.element.animate !== 'function'
    )
      return;

    const height = view?.getComputedStyle(this.element).height ?? '0px';
    const animation = this.element.animate([{ height: previousHeight }, { height }], {
      duration: 400,
      easing: 'linear',
    });
    this.animation = animation;
    const release = (): void => {
      if (this.animation === animation) this.animation = null;
    };
    animation.finished.then(release, release);
  }

  public ngAfterViewInit(): void {
    this.initialized = true;
  }

  public ngOnDestroy(): void {
    this.animation?.cancel();
    this.animation = null;
  }
}
