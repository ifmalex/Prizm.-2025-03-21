import { Router } from '@angular/router';
import { PrizmLanguageSwitcher } from '@prizm-ui/i18n';
import { VersionManagerComponent } from './version-manager.component';
import { LanguageManagerService } from './language-manager.service';
import { PRIZM_VERSIONS_META } from './versions.constants';

// A development checkout must not silently select the published Angular 18 release.
describe('Angular 22 development version', () => {
  for (const hostname of ['localhost', '127.0.0.1', 'fork.example']) {
    it(`keeps the development identity on ${hostname}`, () => {
      const origin = `https://${hostname}`;
      const href = `${origin}/Prizm.-2025-03-21/components/input?lang=en#example`;
      const component = new VersionManagerComponent(
        {} as PrizmLanguageSwitcher,
        {} as LanguageManagerService,
        PRIZM_VERSIONS_META.find(meta => meta.version === '5.8.0')!,
        { hostname, origin, href, search: '?lang=en' } as Location,
        { url: '/components/input?lang=en#example' } as Router
      );
      expect(component.initialVersion?.label).toBe('Angular 22 (development)');
      expect(component.initialVersion?.stackblitz).toBeNull();
      expect(component.getVersionHref(component.initialVersion!)).toBe(href);
      expect(component.versions.some(meta => meta.label === '5.8.0 (ng18)')).toBe(true);
    });
  }
});
