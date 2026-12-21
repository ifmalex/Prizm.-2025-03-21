import { expect, test } from './fixtures';

test('accordion has one named toggle, preserves focus and hides collapsed content', async ({ page }) => {
  await page.goto('/components/accordion');
  const items = page.locator('prizm-accordion-basic-example prizm-accordion-item');
  const first = items.first();
  const button = first.getByRole('button', { name: 'Static_title_h3 - 16 Medium', exact: true });
  const panel = first.locator('.accordion__content');
  await expect(first.getByRole('button')).toHaveCount(1);
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toHaveAttribute('aria-controls', (await panel.getAttribute('id'))!);
  expect(await first.ariaSnapshot()).not.toContain('Lorem Ipsum');
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(() => first.ariaSnapshot()).toContain('Lorem Ipsum');
  await button.press('Space');
  await expect(button).toBeFocused();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Tab');
  await expect(items.nth(1).getByRole('button')).toBeFocused();
});

test('header checkbox works independently of the accordion and disabled items stay closed', async ({
  page,
}) => {
  await page.goto('/components/accordion');
  const items = page.locator('prizm-accordion-with-instruments-example prizm-accordion-item');
  await expect(items.first().getByRole('button')).toBeDisabled();
  const item = items.nth(1);
  const control = item.getByRole('checkbox', { name: 'Checkbox label is here', exact: true });
  const toggle = item.getByRole('button', { name: 'Title number 2', exact: true });
  await control.press('Space');
  await expect(control).toBeChecked();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(control).toBeChecked();
});

test('navigation selection and disclosure have independent keyboard actions', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/navigation');
  const item = page.locator('prizm-navigation-item-expandable').first();
  const row = item.locator(':scope > .container > .nav');
  const panel = item.locator(':scope > .container > .expandable');
  const select = row.locator('.nav__select');
  const toggle = row.locator('.nav__chevron');
  await expect(row.getByRole('button')).toHaveCount(2);
  await expect(toggle).toHaveAttribute('aria-controls', (await panel.getAttribute('id'))!);
  await expect(toggle).toHaveAccessibleName(new RegExp('^(Expand|Collapse|Развернуть|Свернуть) .+'));
  const expanded = await toggle.getAttribute('aria-expanded');
  const pressed = await select.getAttribute('aria-pressed');
  await select.press('Space');
  await expect(select).toHaveAttribute('aria-pressed', String(pressed !== 'true'));
  await expect(toggle).toHaveAttribute('aria-expanded', expanded!);
  // macOS WebKit uses Option+Tab to include links and native controls.
  await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
  await expect(toggle).toBeFocused();
  if (expanded === 'true') await toggle.press('Enter');
  await expect(panel.getByRole('button')).toHaveCount(0);
  await toggle.press('Space');
  await expect(panel.getByRole('button').first()).toBeVisible();
  await expect(select).toHaveAttribute('aria-pressed', String(pressed !== 'true'));
  await toggle.press('Enter');
  await expect(toggle).toBeFocused();
  await expect(panel.getByRole('button')).toHaveCount(0);
});
