import { test, expect } from '@playwright/test';

test('SSR returns component content and hydration metadata before any browser JavaScript', async ({
  request,
}) => {
  const response = await request.get('/components');
  expect(response.status()).toBe(200);
  expect(response.headers()['x-prizm-ssr-errors']).toBe('0');
  const html = await response.text();
  expect(html).toContain('Components from installed packages');
  expect(html).toContain('Accept terms');
  expect(html).toContain('Consumer name');
  expect(html).toMatch(/ng-server-context="ssr"/);
  expect(html).toMatch(/\sngh="/);
  expect(html).toContain('ng-state');
});

test('hydration reuses the server input and attaches working CVA listeners', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  let release!: () => void;
  const ready = new Promise<void>(resolve => {
    release = resolve;
  });
  await page.route('**/*.js', async route => {
    await ready;
    await route.continue();
  });
  try {
    await page.goto('/components', { waitUntil: 'commit' });
    const input = page.getByRole('textbox', { name: 'Consumer name', exact: true });
    await expect(input).toHaveValue('Initial');
    await input.evaluate(element => {
      (window as unknown as { prizmServerInput: Element }).prizmServerInput = element;
    });
    release();
    await page.waitForLoadState('networkidle');
    expect(
      await input.evaluate(
        element => element === (window as unknown as { prizmServerInput: Element }).prizmServerInput
      )
    ).toBe(true);
    await input.fill('Hydrated package');
    await expect(page.locator('#text-value')).toHaveText('Hydrated package');
    const checkbox = page.getByRole('checkbox', { name: 'Accept terms' });
    await checkbox.press('Space');
    await expect(page.locator('#checkbox-value')).toHaveText('true');
    expect(errors).toEqual([]);
  } finally {
    release();
    await page.unrouteAll({ behavior: 'wait' });
  }
});
