import { expect, test } from './fixtures';

test('current setup and local examples link to the maintained fork guide', async ({ page }) => {
  const guide = 'https://github.com/ifmalex/Prizm.-2025-03-21/blob/main/docs/angular-migration/GUIDE.md';
  await page.goto('/how-to-work/for-developers');
  await expect(page.getByRole('link', { name: 'Руководство по миграции Angular 22' })).toHaveAttribute(
    'href',
    guide
  );
  await expect(
    page.getByRole('heading', { name: 'Справочно: установка прежних опубликованных версий:' })
  ).toBeVisible();
  await page.goto('/components/cron');
  await expect(page.getByRole('link', { name: 'Local Angular 22 example' }).first()).toHaveAttribute(
    'href',
    guide
  );
});
