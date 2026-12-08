import { PrizmLanguageSwitcher } from './language-switcher.service';
import { PRIZM_RUSSIAN_LANGUAGE } from '../languages/russian/russian';
import { PrizmLanguageStorage } from '../interfaces';

describe('language switching without persistent browser storage', () => {
  it.each([undefined, null])('supports SSR with storage %s', storage => {
    const switcher = new PrizmLanguageSwitcher(PRIZM_RUSSIAN_LANGUAGE, 'language', storage, null);
    expect(switcher.language).toBe('russian');
    switcher.setLanguage('english');
    expect(switcher.language).toBe('english');
    switcher.clear();
    expect(switcher.language).toBe('russian');
    switcher.complete();
  });

  it.each([true, false])('uses the selected language when storage writes fail (readable: %s)', readable => {
    const storage = {
      getItem: () => {
        if (!readable) throw new Error('Storage disabled');
        return 'russian';
      },
      setItem: () => {
        throw new Error('Storage disabled');
      },
      removeItem: () => {
        throw new Error('Storage disabled');
      },
    } as unknown as PrizmLanguageStorage;
    const switcher = new PrizmLanguageSwitcher(PRIZM_RUSSIAN_LANGUAGE, 'language', storage, null);
    switcher.setLanguage('english');
    expect(switcher.language).toBe('english');
    expect(() => switcher.clear()).not.toThrow();
    expect(switcher.language).toBe('russian');
    switcher.complete();
  });
});
