import { expect, test } from './fixtures';

test('current docs identify Angular 22 and never offer the legacy online recipe', async ({ page }) => {
  await page.goto('/components/cron');
  await expect(page.locator('prizm-version-manager .select-block')).toContainText('Angular 22 (development)');
  await expect(page.locator('prizm-version-manager .select-block a[href*="stackblitz"]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Local Angular 22 example' }).first()).toBeVisible();
  await expect(page.locator('prizm-doc-example .icon-stackblitz')).toHaveCount(0);
});

test('input labels name the native field and clear works with keyboard and pointer', async ({ page }) => {
  await page.goto('/components/input');
  const example = page.locator('prizm-input-basic-example');
  const input = example.getByRole('textbox', { name: 'Заголовок', exact: true });
  await input.fill('Keyboard clear');
  const clear = example.getByRole('button', { name: /^(Clear|Очистить)$/ });
  await clear.focus();
  await page.keyboard.press('Space');
  await expect(input).toHaveValue('');
  await input.fill('Pointer clear');
  await clear.click();
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
});

test('calendar months can be selected with Enter and Space', async ({ page }) => {
  await page.goto('/components/calendar-month');
  const example = page.locator('prizm-calendar-month-example-1');
  const value = example.locator('p');
  const before = await value.innerText();
  const months = example.locator('.z-cell[role="button"]');
  await months.nth(0).focus();
  await page.keyboard.press('Enter');
  await expect(value).not.toHaveText(before);
  const after = await value.innerText();
  await months.nth(1).focus();
  await page.keyboard.press('Space');
  await expect(value).not.toHaveText(after);
});

test('closing a tab is a separate named keyboard control', async ({ page }) => {
  await page.goto('/components/tabs');
  const example = page.locator('prizm-tabs-example-closable');
  await expect(example.locator('prizm-tab')).toHaveCount(5);
  await expect(example.locator('button.page button')).toHaveCount(0);
  const close = example.locator('button.page__cancel').first();
  await expect(close).toHaveAccessibleName(/close|закрыть/i);
  await close.focus();
  await page.keyboard.press('Space');
  await expect(example.locator('prizm-tab')).toHaveCount(4);
  await expect(example.locator('button.page').first()).toContainText('Вкладка 2');
});

test('current documentation links to the fork repository and its source', async ({ page }) => {
  await page.goto('/components/input');
  const repository = 'https://github.com/ifmalex/Prizm.-2025-03-21';
  const links = page.getByRole('link', { name: 'GitHub repository', exact: true });
  await expect(links.first()).toBeVisible();
  for (const link of await links.all()) await expect(link).toHaveAttribute('href', repository);
  await expect(page.locator('prizm-doc-source-code a').first()).toHaveAttribute('href', repository);
});
