import { AsyncPipe } from '@angular/common';
import {
  ANIMATION_MODULE_TYPE,
  inject,
  HostBinding,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Inject,
  NgZone,
  Optional,
  DOCUMENT,
} from '@angular/core';
import { WA_ANIMATION_FRAME } from '@ng-web-apis/common';
import { Observable } from 'rxjs';
import { distinctUntilChanged, map, startWith, throttleTime } from 'rxjs/operators';
import { prizmZoneOptimized } from '../../observables';
import { PRIZM_ANIMATION_OPTIONS, PRIZM_SCROLL_REF } from '../../tokens';
import type { PrizmAnimationOptions } from '../../animations/types';
type AnimationOptions = Omit<PrizmAnimationOptions, 'value'>;
import { PrizmAbstractTestId } from '../../abstract/interactive';
import { PrizmLetDirective } from '@prizm-ui/helpers';
import { PrizmScrollbarWrapperDirective } from './scrollbar-wrapper.directive';
import { PrizmScrollbarDirective } from './scrollbar.directive';

@Component({
  selector: 'prizm-scroll-controls',
  templateUrl: './scroll-controls.component.html',
  styleUrls: ['./scroll-controls.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,

  imports: [AsyncPipe, PrizmLetDirective, PrizmScrollbarWrapperDirective, PrizmScrollbarDirective],
})
export class PrizmScrollControlsComponent extends PrizmAbstractTestId {
  override readonly testId_ = 'ui_scroll_controls';

  readonly refresh$ = this.animationFrame$.pipe(
    throttleTime(300),
    map(() => this.scrollbars),
    startWith([false, false]),
    distinctUntilChanged((a, b) => a[0] === b[0] && a[1] === b[1]),
    prizmZoneOptimized(this.ngZone)
  );

  readonly animation = {
    value: '',
    ...this.options,
  } as const;

  private readonly nativeAnimationsDisabled =
    inject(ANIMATION_MODULE_TYPE, { optional: true }) === 'NoopAnimations';

  @HostBinding('style.--prizm-animation-duration')
  protected get nativeDuration(): string {
    return this.nativeAnimationsDisabled ? '0ms' : (this.options.params?.["duration"] ?? 300) + 'ms';
  }

  @HostBinding('style.--prizm-animation-delay')
  protected get nativeDelay(): string {
    if (this.nativeAnimationsDisabled) return '0ms';
    const delay = this.options.delay ?? 0;
    return typeof delay === 'number' || /^\d+(\.\d+)?$/.test(delay) ? delay + 'ms' : delay;
  }

  constructor(
    @Inject(PRIZM_ANIMATION_OPTIONS) private readonly options: AnimationOptions,
    @Inject(NgZone) private readonly ngZone: NgZone,
    @Inject(DOCUMENT) private readonly documentRef: Document,
    @Optional()
    @Inject(PRIZM_SCROLL_REF)
    private readonly scrollRef: ElementRef<HTMLElement> | null,
    @Inject(WA_ANIMATION_FRAME) private readonly animationFrame$: Observable<number>
  ) {
    super();
  }

  private get scrollbars(): [boolean, boolean] {
    const { clientHeight, scrollHeight, clientWidth, scrollWidth } = this.scrollRef
      ? this.scrollRef.nativeElement
      : this.documentRef.documentElement;

    return [
      Math.ceil((clientHeight / scrollHeight) * 100) < 100,
      Math.ceil((clientWidth / scrollWidth) * 100) < 100,
    ];
  }
}
