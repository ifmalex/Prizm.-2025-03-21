import { FactoryProvider } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { NEVER, of, Subject } from 'rxjs';
import { NAVIGATION_PROVIDERS, NAVIGATION_TITLE } from './navigation.providers';

describe('documentation navigation title', () => {
  const provider = NAVIGATION_PROVIDERS.find(
    entry => (entry as FactoryProvider).provide === NAVIGATION_TITLE
  ) as FactoryProvider;

  it('keeps the parent title when a documentation tab has no title of its own', () => {
    const events = new Subject<NavigationEnd>();
    const route = {
      firstChild: { data: of({}) },
      snapshot: {
        data: {},
        firstChild: { data: { title: 'Colors' }, firstChild: { data: {}, firstChild: null } },
      },
    } as unknown as ActivatedRoute;
    const changed = jest.fn();
    provider.useFactory({ events } as unknown as Router, route, 'Prizm: ', NEVER).subscribe(changed);
    events.next(new NavigationEnd(1, '/colors/Colors_in_themes', '/colors/Colors_in_themes'));
    expect(changed).toHaveBeenCalledWith('Prizm: Colors');
  });

  it('prefers a more specific child title', () => {
    const events = new Subject<NavigationEnd>();
    const route = {
      firstChild: { data: of({ title: 'Guidelines' }) },
      snapshot: {
        data: { title: 'Guidelines' },
        firstChild: { data: { title: 'Colors' }, firstChild: null },
      },
    } as unknown as ActivatedRoute;
    const changed = jest.fn();
    provider.useFactory({ events } as unknown as Router, route, 'Prizm: ', NEVER).subscribe(changed);
    events.next(new NavigationEnd(1, '/colors', '/colors'));
    expect(changed).toHaveBeenCalledWith('Prizm: Colors');
  });
});
