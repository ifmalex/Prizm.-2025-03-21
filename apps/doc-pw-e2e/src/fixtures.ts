import { expect, test as base } from '@playwright/test';

// Keep application errors strict while isolating the external analytics service.
export const test = base.extend<{ applicationErrors: void }>({
  applicationErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      await page.route('https://mc.yandex.ru/metrika/tag.js', route =>
        route.fulfill({ status: 200, contentType: 'application/javascript', body: '' })
      );
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => {
        if (message.type() === 'error') errors.push(message.text());
      });
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };
