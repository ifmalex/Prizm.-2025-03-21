import { TestBed } from '@angular/core/testing';
import { HIGHLIGHT_OPTIONS, HighlightJS } from 'ngx-highlightjs';
import { firstValueFrom } from 'rxjs';
import { HIGHLIGHT_OPTIONS_VALUE } from './highlight-options';

describe('documentation syntax highlighting', () => {
  it('initializes the real loader and highlights all configured source languages', async () => {
    const browser = window as unknown as { hljs?: unknown };
    const previous = browser.hljs;
    delete browser.hljs;
    try {
      TestBed.configureTestingModule({
        providers: [{ provide: HIGHLIGHT_OPTIONS, useValue: HIGHLIGHT_OPTIONS_VALUE }],
      });
      const highlight = TestBed.inject(HighlightJS);
      for (const [language, code, token] of [
        ['typescript', 'export class Sample {}', 'hljs-keyword'],
        ['xml', '<button>Save</button>', 'hljs-name'],
        ['less', 'button { color: red; }', 'hljs-attribute'],
      ]) {
        const result = await firstValueFrom(highlight.highlightAuto(code, [language]));
        expect(result.value).toContain(token);
      }
      expect(browser.hljs).toBeDefined();
    } finally {
      if (previous === undefined) delete browser.hljs;
      else browser.hljs = previous;
      TestBed.resetTestingModule();
    }
  });
});
