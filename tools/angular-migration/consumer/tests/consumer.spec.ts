import { test as base, expect } from '@playwright/test';
const test = base.extend<{ applicationErrors: void }>({
  applicationErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('response', response => {
        const serverErrors = response.headers()['x-prizm-ssr-errors'];
        if (serverErrors && serverErrors !== '0')
          errors.push(`SSR errors: ${serverErrors} ${response.url()}`);
        if (response.status() >= 400 && new URL(response.url()).hostname === '127.0.0.1')
          errors.push(`${response.status()} ${response.url()}`);
      });
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

test('loads the packaged component route lazily', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', request => {
    if (request.resourceType() === 'script') scripts.push(request.url());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Prizm package consumer');
  await expect(page.locator('#forms')).toHaveCount(0);
  const initial = scripts.length;
  await page.getByRole('link', { name: 'Components', exact: true }).click();
  await expect(page.getByRole('checkbox', { name: 'Accept terms' })).toBeVisible();
  expect(scripts.length).toBeGreaterThan(initial);
});

test('form values, keyboard and disabled state work with installed CVAs', async ({ page }) => {
  await page.goto('/components');
  const checkbox = page.getByRole('checkbox', { name: 'Accept terms' });
  await checkbox.focus();
  await checkbox.press('Space');
  await expect(checkbox).toBeChecked();
  await expect(page.locator('#checkbox-value')).toHaveText('true');
  const input = page.getByRole('textbox', { name: 'Consumer name', exact: true });
  await input.fill('Tarball value');
  await expect(page.locator('#text-value')).toHaveText('Tarball value');
  await page.getByRole('button', { name: 'Toggle disabled', exact: true }).click();
  await expect(checkbox).toBeDisabled();
  await page.getByRole('button', { name: 'Toggle disabled', exact: true }).click();
  await expect(checkbox).toBeEnabled();
  await checkbox.click();
  await expect(page.locator('#checkbox-value')).toHaveText('false');
});

test('date popup commits the selected day', async ({ page }) => {
  await page.goto('/components');
  const date = page.locator('#date');
  const input = date.getByRole('textbox');
  await expect(input).toHaveValue('05.12.2026');
  await date.locator('button[prizmInputIconButton="calendar-blank"]').click();
  const calendar = page.locator('prizm-calendar');
  await expect(calendar).toBeVisible();
  await calendar.getByText('6', { exact: true }).first().click();
  await expect(input).toHaveValue('06.12.2026');
  await expect(calendar).not.toBeVisible();
});

test('table headers and row identity survive immutable reorder', async ({ page }) => {
  await page.goto('/components');
  await expect(page.getByRole('columnheader', { name: 'Name', exact: true })).toBeVisible();
  const input = page.locator('input[data-id="1"]');
  const original = await input.elementHandle();
  await input.fill('Unsaved draft');
  await page.getByRole('button', { name: 'Reorder rows' }).click();
  await expect(page.locator('#table tbody input').first()).toHaveAttribute('data-id', '2');
  await expect(input).toHaveValue('Unsaved draft');
  expect(await original!.evaluate(element => element.isConnected)).toBe(true);
});

test('dialog closes through Escape, waits for DOM removal and restores focus', async ({ page }) => {
  await page.goto('/components');
  const trigger = page.getByRole('button', { name: 'Open dialog' });
  await trigger.click();
  const overlay = page.locator('prizm-overlay');
  const dialog = overlay.getByRole('dialog', { name: 'Consumer dialog details', exact: true });
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(dialog.getByText('Consumer dialog', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(overlay).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('navigation expansion and selection update the consuming application', async ({ page }) => {
  await page.goto('/components');
  const group = page.locator('prizm-navigation-item-expandable').first();
  await group.locator(':scope > .container > .nav > .nav__chevron').click();
  await group.getByText('Second', { exact: true }).click();
  await expect(page.locator('#active-item')).toHaveText('Second');
});

test('theme, bundled fonts and lazy SVG icons load from the installed packages', async ({ page }) => {
  await page.goto('/components');
  await page.evaluate(() => document.fonts.ready);
  const before = await page.locator('body').evaluate(body => getComputedStyle(body).backgroundColor);
  await page.getByRole('button', { name: 'Toggle theme' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-prizm-theme', 'dark');
  await expect(page.locator('body')).not.toHaveCSS('background-color', before);
  await expect(page.locator('#icons prizm-icons svg path')).not.toHaveCount(0);
  await expect(page.locator('#icons prizm-flag-icons svg path')).not.toHaveCount(0);
  expect(
    await page.evaluate(() =>
      Array.from(document.fonts).some(font => font.family.includes('Inter') && font.status === 'loaded')
    )
  ).toBe(true);
});

test('accordion retains projected consumer content', async ({ page, browserName }) => {
  // Check WebKit's link traversal mode on plain HTML before loading the component.
  let linkKey = 'Tab';
  if (browserName === 'webkit') {
    await page.setContent('<input><a href="#probe">Probe</a><input>');
    const start = page.locator('input').first();
    const probe = page.getByRole('link');
    await start.focus();
    await page.keyboard.press('Tab');
    if (!(await probe.evaluate(el => el === document.activeElement))) {
      linkKey = 'Alt+Tab';
      await start.focus();
      await page.keyboard.press(linkKey);
      await expect(probe).toBeFocused();
    }
  }
  await page.goto('/components');
  const item = page.locator('prizm-accordion-item');
  const trigger = item.getByRole('button', { name: 'Details', exact: true });
  const link = item.getByRole('link', { name: 'Projected consumer content' });
  await expect(link).toHaveCount(0);
  await trigger.press('Enter');
  await expect(link).toBeVisible();
  await page.keyboard.press(linkKey);
  await expect(link).toBeFocused();
  await trigger.press('Space');
  await expect(link).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect
    .poll(() => item.locator('.accordion__content').evaluate(el => el.getBoundingClientRect().height))
    .toBe(0);
});

test('packaged chart draws and query-builder edits and adds conditions', async ({ page }) => {
  await page.goto('/extras');
  const canvas = page.locator('canvas').first();
  await expect(canvas).toBeVisible();
  await expect
    .poll(() =>
      canvas.evaluate(element => {
        const c = element as HTMLCanvasElement;
        const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
        return data.some((value, index) => index % 4 === 3 && value > 0);
      })
    )
    .toBe(true);
  const query = page.locator('prizm-query-builder');
  await expect(query.locator('input')).toHaveCount(3);
  await query.getByRole('textbox', { name: 'Value', exact: true }).fill('Updated');
  await query.getByRole('button', { name: 'Добавить условие или группу', exact: true }).click();
  await page.locator('prizm-overlay').getByText('Добавить запрос', { exact: true }).click();
  await expect(query.locator('input')).toHaveCount(6);
  await expect(query.getByRole('textbox', { name: 'Value', exact: true }).last()).toHaveValue('Updated');
});

if (process.env.PRIZM_CONSUMER_SETUP === 'ng-add') {
  test('ng add copies the published font asset', async ({ request }) => {
    const response = await request.get('/assets/prizm-ui/fonts/Inter-Regular.woff2');
    expect(response.ok()).toBe(true);
    expect((await response.body()).length).toBeGreaterThan(1000);
  });
}
