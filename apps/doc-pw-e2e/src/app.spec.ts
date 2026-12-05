import { expect, test } from '@playwright/test';

let pageErrors: string[];

test.beforeEach(({ page }) => {
  pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') pageErrors.push(message.text());
  });
});

test.afterEach(() => expect(pageErrors).toEqual([]));

test('input accepts text and clears it', async ({ page }) => {
  await page.goto('/components/input');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Input/);
  const example = page.locator('prizm-input-basic-example');
  const input = example.getByRole('textbox');
  await input.fill('Prizm regression');
  await expect(input).toHaveValue('Prizm regression');
  await example.getByRole('button').click();
  await expect(input).toHaveValue('');
});

test('calendar selection updates the form value', async ({ page }) => {
  await page.goto('/components/input-layout-date');
  const example = page.locator('prizm-input-layout-date-base-example');
  const input = example.getByRole('textbox');
  await expect(input).toHaveValue('15.01.2017');
  await example.locator('button[prizmInputIconButton="calendar-blank"]').click();
  const calendar = page.locator('prizm-calendar');
  await expect(calendar).toBeVisible();
  await calendar.getByText('16', { exact: true }).click();
  await expect(input).toHaveValue('16.01.2017');
  await expect(calendar).not.toBeVisible();
});

test('input mask formats complete values and clears incomplete ones', async ({ page }) => {
  await page.goto('/components/input-mask');
  const input = page.locator('prizm-input-mask-basic-example').getByRole('textbox');
  await input.fill('12345');
  await expect(input).toHaveValue('123:45');
  await input.fill('12');
  await input.press('Tab');
  await expect(input).toHaveValue('');
});

test('dialog closes with Escape and restores focus', async ({ page }) => {
  await page.goto('/components/dialogs/dialog');
  const trigger = page.locator('prizm-dialog-service-example').getByRole('button', { name: 'Show Dialog' });
  await trigger.click();
  const overlay = page.locator('prizm-overlay');
  await expect(overlay.getByText('Header', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(overlay).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('table and navigation examples render', async ({ page }) => {
  await page.goto('/components/table');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Table/);
  await expect(page.locator('table').first()).toBeVisible();
  await page.goto('/components/navigation');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Navigation/);
  await expect(page.locator('prizm-navigation').first()).toBeVisible();
});

test('live demo exposes component inputs', async ({ page }) => {
  await page.goto('/components/input/Live_demo');
  await expect(page.getByRole('heading', { level: 1, name: 'Input KIT' })).toBeVisible();
  await expect(page.getByText('Name and description', { exact: true }).first()).toBeVisible();
});

test('example source loads and syntax highlighting runs', async ({ page }) => {
  await page.goto('/components/input');
  const example = page.locator('prizm-doc-example#base');
  await example.getByRole('button', { name: 'TypeScript', exact: true }).click();
  const code = example.locator('.t-content_visible prizm-doc-code');
  await expect(code).toContainText('InputBasicExampleComponent');
  await expect(code.locator('.hljs-keyword').first()).toBeVisible();
});
