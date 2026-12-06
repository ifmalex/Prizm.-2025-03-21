import { runInNewContext } from 'node:vm';
import { prizmRawLoad } from './raw-load';
import { prizmRawLoadRecord } from './raw-load-record';

describe('raw source modules', () => {
  it('unwraps an import promise from a different realm', async () => {
    const foreign = runInNewContext('Promise.resolve({ default: "<div>Source</div>" })');
    expect(foreign instanceof Promise).toBe(false);
    expect(await prizmRawLoad(foreign)).toBe('<div>Source</div>');
  });
  it('keeps literal text and unwraps each source tab independently', async () => {
    expect(
      await prizmRawLoadRecord({
        TypeScript: Promise.resolve({ default: 'class Demo {}' }),
        HTML: '<input />',
      })
    ).toEqual({ TypeScript: 'class Demo {}', HTML: '<input />' });
  });
});
