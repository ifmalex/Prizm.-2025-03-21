import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostBinding,
  inject,
  Inject,
  OnInit,
  Output,
  ViewEncapsulation,
  ChangeDetectionStrategy,
} from '@angular/core';
import { WA_WINDOW, WA_LOCAL_STORAGE } from '@ng-web-apis/common';
import { TuiSwipeService } from '@taiga-ui/cdk';
import { skip, Subject } from 'rxjs';
import { PrizmThemeService } from '@prizm-ui/theme';
import { distinctUntilChanged, filter, takeUntil, tap } from 'rxjs/operators';
import { PrizmDestroyService } from '@prizm-ui/helpers';

@Component({
  selector: `prizm-doc-main`,
  templateUrl: `./main.template.html`,
  styleUrls: [`./main.style.less`],
  encapsulation: ViewEncapsulation.None,
  providers: [TuiSwipeService, PrizmDestroyService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrizmDocMainComponent implements OnInit {
  night =
    this.storage.getItem(`night`) === `true` ||
    (this.storage.getItem(`night`) === null &&
      this.windowRef.matchMedia(`(prefers-color-scheme: dark)`).matches);

  readonly change$ = new Subject<void>();

  @Output() contentReady: EventEmitter<HTMLElement> = new EventEmitter();

  readonly themeSwitcher = inject(PrizmThemeService);
  readonly destroy$ = inject(PrizmDestroyService);

  constructor(
    @Inject(WA_LOCAL_STORAGE) private readonly storage: Storage,
    @Inject(WA_WINDOW) private readonly windowRef: Window,
    private readonly cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // fist sync theme with taiga
    this.themeSwitcher.update(this.night ? 'dark' : 'light');

    // update taiga theme on change prizm theme
    this.themeSwitcher.change$
      .pipe(
        filter(i => i?.el === this.themeSwitcher.rootElement),
        distinctUntilChanged((a, b) => a.theme === b.theme),
        tap(theme => {
          this.onMode(theme.theme === 'dark');
          this.cdRef.markForCheck();
        }),
        takeUntil(this.destroy$)
      )
      .subscribe();
  }

  @HostBinding('attr.tuiTheme')
  get taigaTheme(): 'dark' | 'light' | null {
    return this.night ? 'dark' : 'light';
  }

  @HostBinding(`attr.data-mode`)
  get mode(): 'onDark' | 'onLight' | null {
    return this.night ? `onDark` : null;
  }

  public onMode(night: boolean): void {
    this.night = night;
    this.change$.next();
    this.storage.setItem(`night`, String(night));
  }
}
