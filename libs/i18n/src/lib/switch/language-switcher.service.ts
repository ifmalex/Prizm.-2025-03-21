import { Inject, Injectable, Optional } from '@angular/core';
import { WA_LOCAL_STORAGE } from '@ng-web-apis/common';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { PrizmLanguage, PrizmLanguageLoader, PrizmLanguageName, PrizmLanguageStorage } from '../interfaces';
import { PRIZM_LANGUAGE_STORAGE_KEY } from '../tokens';
import { PRIZM_LANGUAGE_LOADER } from '../tokens/language-loader';
import { PRIZM_DEFAULT_LANGUAGE } from '../tools';

import { prizmAsyncLoadLanguage } from './utils';
import { map } from 'rxjs/operators';

function readStoredLanguage(
  storage: PrizmLanguageStorage | null | undefined,
  key: string
): PrizmLanguageName | null {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: `root` })
export class PrizmLanguageSwitcher extends BehaviorSubject<Observable<PrizmLanguage>> {
  constructor(
    @Inject(PRIZM_DEFAULT_LANGUAGE)
    private readonly fallback: PrizmLanguage,
    @Inject(PRIZM_LANGUAGE_STORAGE_KEY)
    private readonly key: string,
    @Inject(WA_LOCAL_STORAGE)
    private readonly storage: PrizmLanguageStorage | null | undefined,
    @Optional()
    @Inject(PRIZM_LANGUAGE_LOADER)
    private readonly loader: PrizmLanguageLoader | null
  ) {
    super(prizmAsyncLoadLanguage(readStoredLanguage(storage, key), loader, fallback));
  }

  private currentLanguage: PrizmLanguageName | null = null;

  public get language(): PrizmLanguageName {
    return this.currentLanguage || readStoredLanguage(this.storage, this.key) || this.fallback.name;
  }

  public get language$(): Observable<PrizmLanguageName> {
    return this.pipe(map(() => this.language));
  }

  public setLanguage(language: PrizmLanguageName): void {
    this.currentLanguage = language;
    try {
      this.storage?.setItem(this.key, language);
    } catch {
      /* Continue without persistent storage. */
    }
    this.next(prizmAsyncLoadLanguage(language, this.loader, this.fallback));
  }

  public clear(): void {
    this.currentLanguage = this.fallback.name;
    try {
      this.storage?.removeItem(this.key);
    } catch {
      /* The in-memory language is still reset. */
    }

    this.next(of(this.fallback));
  }
}
