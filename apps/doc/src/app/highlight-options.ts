import hljs from 'highlight.js/lib/core';
import typescript from 'highlight.js/lib/languages/typescript';
import less from 'highlight.js/lib/languages/less';
import xml from 'highlight.js/lib/languages/xml';
import { activateLineNumbers } from 'ngx-highlightjs/line-numbers';

export const HIGHLIGHT_OPTIONS_VALUE = {
  // Keep the small language set in the initial module: full-page navigation can cancel
  // pending dynamic imports in WebKit while HighlightLoader is still initializing.
  coreLibraryLoader: async (): Promise<unknown> => ({ default: hljs }),
  lineNumbersLoader: async (): Promise<unknown> => ({ activateLineNumbers }),
  languages: {
    typescript: async (): Promise<unknown> => ({ default: typescript }),
    less: async (): Promise<unknown> => ({ default: less }),
    xml: async (): Promise<unknown> => ({ default: xml }),
  },
};
