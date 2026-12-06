import { expect, test } from './fixtures';

const scope = 'prizm-message-info-example';

test('toast can be opened and closed by its public id', async ({ page }) => {
  await page.goto('/components/toast');
  const example = page.locator(scope);
  await example.locator('.show-toast-by-id').click();
  const toast = page.locator('#prizm-toast-idour-id-1');
  await expect(toast).toBeVisible();
  await example.locator('.close-toast-by-id').click();
  await expect(toast).toHaveCount(0);
});

for (const position of ['tl', 'tr', 'tm', 'bl', 'br', 'bm']) {
  test(`toast keeps the ${position} viewport placement`, async ({ page }) => {
    await page.goto('/components/toast');
    const example = page.locator(scope);
    await example.locator(`.toast-position-button-${position}`).click();
    await example.locator('.show-toast-by-id').click();
    const toast = page.locator('#prizm-toast-idour-id-1');
    await expect(toast).toBeVisible();
    await expect
      .poll(async () => {
        const rect = await toast.boundingBox();
        if (!rect) return false;
        const viewport = page.viewportSize()!;
        const vertical = position[0] === 't' ? rect.y : viewport.height - rect.y - rect.height;
        const horizontal =
          position[1] === 'l'
            ? rect.x
            : position[1] === 'r'
              ? viewport.width - rect.x - rect.width
              : Math.abs(rect.x + rect.width / 2 - viewport.width / 2) + 10;
        return Math.abs(vertical - 10) < 1 && Math.abs(horizontal - 10) < 1;
      })
      .toBe(true);
    await example.locator('.close-toast-by-id').click();
    await expect(toast).toHaveCount(0);
  });
}
