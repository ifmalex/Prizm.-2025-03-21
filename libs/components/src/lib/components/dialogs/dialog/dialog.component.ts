import { CdkTrapFocus } from '@angular/cdk/a11y';
import { PrizmActionLabelDirective } from '@prizm-ui/i18n';
import {
  ANIMATION_MODULE_TYPE,
  ChangeDetectionStrategy,
  Component,
  HostBinding,
  Inject,
  inject,
  Input,
} from '@angular/core';
import { Observable } from 'rxjs';
import { PRIZM_ANIMATIONS_DURATION } from '../../../tokens';
import { PRIZM_DIALOG_CLOSE_STREAM, PRIZM_DIALOG_PROVIDERS } from './dialog-options';
import type { PrizmAnimationOptions } from '../../../animations/types';
import { prizmPure } from '@prizm-ui/core';
import { takeUntil } from 'rxjs/operators';
import { PrizmDestroyService, PrizmToTypePipe } from '@prizm-ui/helpers';
import {
  PrizmBaseDialogContext,
  PrizmDialogButton,
  PrizmDialogOptions,
  PrizmDialogSize,
} from './dialog.models';
import {
  PolymorphContent,
  PolymorphModule,
  PrizmHintOnOverflowDirective,
} from '../../../directives';
import { PrizmAbstractTestId } from '../../../abstract/interactive';

import { PrizmTheme, PrizmThemeModule } from '@prizm-ui/theme';
import { PrizmButtonComponent } from '../../button';
import { PrizmScrollbarModule } from '../../scrollbar';
import { PrizmIconsFullRegistry } from '@prizm-ui/icons/core';
import { prizmIconsXmark } from '@prizm-ui/icons/full/source';

@Component({
  host: { 'animate.enter': 'prizm-dialog-enter' },
  selector: 'prizm-dialog',
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.less'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: PRIZM_DIALOG_PROVIDERS,
  imports: [
    PolymorphModule,
    PrizmThemeModule,
    PrizmButtonComponent,
    CdkTrapFocus,
    PrizmToTypePipe,
    PrizmScrollbarModule,
    PrizmHintOnOverflowDirective, PrizmActionLabelDirective
  ],
})
export class PrizmDialogComponent<O = unknown, DATA = unknown> extends PrizmAbstractTestId {
  @Input()
  public context!: PrizmBaseDialogContext<O, PrizmDialogOptions<O, DATA>>;

  @HostBinding('style.--prizm-animation-duration')
  protected get nativeDuration(): string {
    return this.nativeAnimationDisabled ? '0ms' : this.duration + 'ms';
  }

  @HostBinding('attr.data-prizm-overlay-animation')
  protected get nativeOverlayDuration(): number {
    return this.nativeAnimationDisabled ? 0 : this.duration;
  }

  private readonly nativeAnimationDisabled =
    inject(ANIMATION_MODULE_TYPE, { optional: true }) === 'NoopAnimations';

  @Input()
  public close!: () => void;

  protected get accessibleName(): string | null {
    const { ariaLabel, header, outerHeader } = this.context;
    const title = outerHeader || header;
    return ariaLabel?.trim() || (typeof title === 'string' && title.trim()) || null;
  }

  get theme(): PrizmTheme {
    return this.context.theme!;
  }

  @HostBinding('attr.prizm-size')
  public get size(): PrizmDialogSize {
    return this.context.size;
  }

  @HostBinding('attr.prizm-dialog-id')
  public get id(): string {
    return this.context.id as string;
  }

  public get slideInTop(): PrizmAnimationOptions {
    return this.animation;
  }

  override readonly testId_ = 'ui_overlay';

  @HostBinding('style.width')
  readonly width = '100%';

  @HostBinding('attr.data-testid')
  override get testId() {
    const postfix = this.testIdPostfix || this.context.testId;
    return this.generateMainTestId + (postfix ? `--${postfix}` : '');
  }
  override set testId(value: string) {
    this.testIdPostfix = value;
  }

  @prizmPure
  public get isFooterArray(): boolean {
    return Boolean(this.footer && Array.isArray(this.footer) && this.footer.length);
  }

  readonly BUTTONS!: PrizmDialogButton<O, PrizmDialogOptions<O, DATA>>[];

  @prizmPure
  public get footer():
    | PolymorphContent<PrizmBaseDialogContext<O, PrizmDialogOptions<O, DATA>>>
    | PrizmDialogButton<O, PrizmDialogOptions<O, DATA>>[] {
    return (this.context.footer ?? [
      {
        size: this.context.size,
        action: (ctx: PrizmBaseDialogContext<O, PrizmDialogOptions<O, DATA>>): void => {
          ctx.completeWith(null as any);
        },
        text: this.context.closeWord,
      },
    ]) as any;
  }

  private readonly animation = {
    value: '',
    params: {
      start: '40px',
      duration: this.duration,
    },
  } as const;

  private readonly iconsFullRegistry = inject(PrizmIconsFullRegistry);

  constructor(
    @Inject(PRIZM_ANIMATIONS_DURATION) protected readonly duration: number,
    @Inject(PRIZM_DIALOG_CLOSE_STREAM) readonly close$: Observable<unknown>,
    private readonly destroy$: PrizmDestroyService
  ) {
    super();
    close$.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.close();
    });

    this.iconsFullRegistry.registerIcons(prizmIconsXmark);
  }
}
