import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RawLoaderContent, TuiDocExample } from '@prizm-ui/doc';
import { PrizmCronPeriod, PrizmCronTabItem } from '@prizm-ui/components';

@Component({
    selector: 'prizm-cron-example',
    templateUrl: './cron.component.html',
    styleUrls: ['./cron.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class CronComponent {
  public periodVariants: ReadonlyArray<PrizmCronPeriod> = [];
  public period: PrizmCronPeriod = {
    start: null,
    indefinitely: true,
    end: null,
  };
  public disabled = false;
  public minHeight: string | null = null;
  public width: string | null = null;
  public cronTitle: string | null = null;
  public autoSubmit = false;
  public hidePeriod = false;
  public showHumanReadable = true;
  public hideResult = false;
  public resetButton = false;
  public selected: PrizmCronTabItem = 'hour';
  tabs: PrizmCronTabItem[] = ['hour', 'day', 'month', 'year'];
  readonly allTabs: PrizmCronTabItem[] = ['second', 'minute', 'hour', 'day', 'month', 'year'];
  public value!: string;
  public maxWidth: string | null = null;
  readonly tabsVariants: ReadonlyArray<PrizmCronTabItem[]> = [
    ['second', 'minute', 'hour', 'day', 'month', 'year'],
    ['hour', 'day', 'month', 'year'],
    ['day', 'month', 'year'],
  ];
  readonly setupModule: RawLoaderContent = import("./examples/setup-module.md.raw.generated");

  readonly exampleBase: TuiDocExample = {
    TypeScript: import("./examples/base/cron-base-example.component.ts.raw.generated"),
    HTML: import("./examples/base/cron-base-example.component.html.raw.generated"),
  };

  readonly exampleSpecifiedTabs: TuiDocExample = {
    TypeScript: import("./examples/specified-tabs/cron-specified-tabs-example.component.ts.raw.generated"),
    HTML: import("./examples/specified-tabs/cron-specified-tabs-example.component.html.raw.generated"),
  };
  readonly exampleFullwidthCron: TuiDocExample = {
    TypeScript: import("./examples/fullwidth/cron-fullwidth-example.component.ts.raw.generated"),
    HTML: import("./examples/fullwidth/cron-fullwidth-example.component.html.raw.generated"),
  };
  readonly exampleFilteredListCron: TuiDocExample = {
    TypeScript: import("./examples/filtered-list/cron-filtered-list-example.component.ts.raw.generated"),
    HTML: import("./examples/filtered-list/cron-filtered-list-example.component.html.raw.generated"),
  };
  readonly exampleReset: TuiDocExample = {
    TypeScript: import("./examples/reset/cron-reset-example.component.ts.raw.generated"),
    HTML: import("./examples/reset/cron-reset-example.component.html.raw.generated"),
  };
  readonly nativeDate: TuiDocExample = {
    TypeScript: import("./examples/native-date/cron-native-date-example.component.ts.raw.generated"),
    HTML: import("./examples/native-date/cron-native-date-example.component.html.raw.generated"),
  };
  readonly exampleI18n: TuiDocExample = {
    TypeScript: import("./examples/i18n/cron-i18n-example.component.ts.raw.generated"),
    HTML: import("./examples/i18n/cron-i18n-example.component.html.raw.generated"),
  };
}
