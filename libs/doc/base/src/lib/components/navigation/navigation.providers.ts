import { PrizmDestroyService } from '@prizm-ui/helpers';
import { InjectionToken, Provider } from '@angular/core';
import { ActivatedRoute, ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { tuiIsPresent } from '@taiga-ui/cdk';
import { Observable } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';

import { PRIZM_DOC_PAGES } from '../../tokens/pages';
import { PRIZM_DOC_TITLE } from '../../tokens/title';
import { PrizmDocPages } from '../../types/pages';

export const NAVIGATION_TITLE = new InjectionToken<Observable<string>>(`[NAVIGATION_TITLE]: Page title`);
export const NAVIGATION_LABELS = new InjectionToken<Observable<string[]>>(
  `[NAVIGATION_LABELS]: Navigation sections labels for search`
);
export const NAVIGATION_ITEMS: InjectionToken<Observable<PrizmDocPages[]>> = new InjectionToken<
  Observable<PrizmDocPages[]>
>(`[NAVIGATION_ITEMS]: Navigation pages`);

export const NAVIGATION_PROVIDERS: Provider[] = [
  PrizmDestroyService,
  {
    provide: NAVIGATION_TITLE,
    deps: [Router, ActivatedRoute, PRIZM_DOC_TITLE, PrizmDestroyService],
    useFactory: (
      router: Router,
      activatedRoute: ActivatedRoute,
      titlePrefix: string,
      destroy$: Observable<void>
    ): Observable<string> => {
      return router.events.pipe(
        filter(event => event instanceof NavigationEnd),
        map(() => {
          let route: ActivatedRouteSnapshot | null = activatedRoute.snapshot;
          let title = '';
          while (route) {
            title = route.data['title'] ?? title;
            route = route.firstChild;
          }
          return titlePrefix + title;
        }),
        takeUntil(destroy$)
      );
    },
  },
  {
    provide: NAVIGATION_LABELS,
    deps: [PRIZM_DOC_PAGES],
    useFactory: (pages: Observable<PrizmDocPages>): Observable<readonly string[]> => {
      return pages.pipe(map(pages => labelsProviderFactory(pages)));
    },
  },
  {
    provide: NAVIGATION_ITEMS,
    deps: [PRIZM_DOC_PAGES],
    useFactory: (pages: Observable<PrizmDocPages>): Observable<PrizmDocPages[]> => {
      return pages.pipe(
        map(pages => {
          const labels = labelsProviderFactory(pages);
          return [
            ...labels.map(label => pages.filter(({ section }) => section === label)),
            pages.filter(page => !page.section),
          ];
        })
      );
    },
  },
];

function labelsProviderFactory(pages: PrizmDocPages): readonly string[] {
  return pages
    .map(({ section }) => section)
    .filter(tuiIsPresent)
    .filter((item, index, array) => array.indexOf(item) === index);
}
