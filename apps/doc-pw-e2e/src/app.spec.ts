import { expect, test } from './fixtures';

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

test('number input handles arrow keys and paste events without clipboard data', async ({ page }) => {
  await page.goto('/components/input-number');
  const input = page.locator('prizm-input-number-basic-example').getByRole('spinbutton');
  await input.fill('12');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('14');
  await input.evaluate(element => element.dispatchEvent(new ClipboardEvent('paste', { bubbles: true })));
  await expect(input).toHaveValue('14');
});

test('dialog closes with Escape and restores focus', async ({ page }) => {
  await page.goto('/components/dialogs/dialog');
  const trigger = page.locator('prizm-dialog-service-example').getByRole('button', { name: 'Show Dialog' });
  await trigger.click();
  const overlay = page.locator('prizm-overlay');
  const dialog = overlay.getByRole('dialog', { name: 'Header', exact: true });
  await expect(dialog.getByText('Header', { exact: true })).toBeVisible();
  await expect(dialog).not.toHaveAttribute('aria-modal', 'true');
  await expect.poll(() => dialog.evaluate(el => el.contains(document.activeElement))).toBe(true);
  for (const key of ['Shift+Tab', 'Shift+Tab', 'Tab', 'Tab']) {
    await page.keyboard.press(key);
    await expect.poll(() => dialog.evaluate(el => el.contains(document.activeElement))).toBe(true);
  }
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

test('saved themes update both the documentation and Taiga styles', async ({ page }) => {
  await page.goto('/components/input');
  await page.evaluate(() => localStorage.setItem('night', 'true'));
  await page.reload();
  const main = page.locator('prizm-doc-main');
  await expect(main).toHaveAttribute('tuiTheme', 'dark');
  const dark = await main.evaluate(element =>
    getComputedStyle(element).getPropertyValue('--tui-background-base').trim()
  );
  expect(dark).not.toBe('');
  await page.evaluate(() => localStorage.setItem('night', 'false'));
  await page.reload();
  await expect(main).toHaveAttribute('tuiTheme', 'light');
  const light = await main.evaluate(element =>
    getComputedStyle(element).getPropertyValue('--tui-background-base').trim()
  );
  expect(light).not.toBe('');
  expect(light).not.toBe(dark);
});

test('chart demo resizes by dragging and stops after mouse release', async ({ page }) => {
  await page.goto('/charts/bar/Live_demo');
  const demo = page.locator('prizm-doc-demo').first();
  const content = demo.locator('.t-content');
  const handle = demo.locator('.t-resizer');
  const before = await content.boundingBox();
  const box = await handle.boundingBox();
  expect(before).not.toBeNull();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x - 120, box!.y + box!.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect.poll(async () => (await content.boundingBox())!.width).toBeLessThan(before!.width - 100);
  const width = (await content.boundingBox())!.width;
  await page.mouse.move(box!.x - 200, box!.y + box!.height / 2);
  expect((await content.boundingBox())!.width).toBe(width);
});

test('native dialog leave finishes before DOM removal and restores focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/components/dialogs/dialog');
  const trigger = page.locator('prizm-dialog-service-example').getByRole('button', { name: 'Show Dialog' });
  // Observe enter before clicking: the class can disappear before the runner's
  // click response arrives, just as leave can finish before Escape returns.
  await page.evaluate(() => {
    const owner = window.document;
    const entering = new MutationObserver(() => {
      const dialog = owner.querySelector<HTMLElement>('prizm-dialog.prizm-dialog-enter');
      if (!dialog) return;
      const style = getComputedStyle(dialog);
      owner.documentElement.setAttribute(
        'data-prizm-dialog-enter',
        JSON.stringify({
          className: dialog.className,
          connected: dialog.isConnected,
          animation: style.animationName,
          duration: style.animationDuration,
        })
      );
      entering.disconnect();
    });
    entering.observe(owner.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    });
  });
  await trigger.click();
  const dialog = page.locator('prizm-dialog');
  await expect(dialog).toBeVisible();
  await dialog.evaluate(element => Promise.all(element.getAnimations().map(animation => animation.finished)));
  await expect(dialog).not.toHaveClass(/prizm-dialog-enter/);
  const entered = JSON.parse((await page.locator('html').getAttribute('data-prizm-dialog-enter'))!);
  expect(entered.className).toMatch(/prizm-dialog-enter/);
  expect(entered.connected).toBe(true);
  expect(entered.animation).not.toBe('none');
  expect(parseFloat(entered.duration)).toBeGreaterThan(0);
  const overlay = page.locator('prizm-overlay');
  // Capture the transient leave state inside the browser: a slow runner can receive
  // the Escape result after the animation and DOM removal have already completed.
  await overlay.evaluate(element => {
    const root = element as HTMLElement;
    const document = root.ownerDocument;
    let total = 0;
    let finished = 0;
    let cancelled = false;
    const leaving = new MutationObserver(() => {
      if (root.getAttribute('aria-hidden') !== 'true') return;
      const animations = root.getAnimations({ subtree: true });
      total = animations.length;
      for (const animation of animations) {
        void animation.finished.then(
          () => {
            finished++;
          },
          () => {
            cancelled = true;
          }
        );
      }
      document.documentElement.setAttribute(
        'data-prizm-overlay-leave',
        JSON.stringify({
          hidden: root.getAttribute('aria-hidden'),
          inert: root.inert,
          connected: root.isConnected,
          animations: total,
        })
      );
      leaving.disconnect();
    });
    const removal = new MutationObserver(() => {
      if (root.isConnected) return;
      document.documentElement.setAttribute(
        'data-prizm-overlay-finished-before-removal',
        String(total > 0 && finished === total && !cancelled)
      );
      leaving.disconnect();
      removal.disconnect();
    });
    leaving.observe(root, { attributes: true, attributeFilter: ['aria-hidden'] });
    removal.observe(document.body, { childList: true, subtree: true });
  });
  await page.keyboard.press('Escape');
  await expect(overlay).toHaveCount(0);
  const document = page.locator('html');
  await expect(document).toHaveAttribute('data-prizm-overlay-leave');
  const leaving = JSON.parse((await document.getAttribute('data-prizm-overlay-leave'))!);
  expect(leaving).toMatchObject({ hidden: 'true', inert: true, connected: true });
  expect(leaving.animations).toBeGreaterThan(0);
  await expect(document).toHaveAttribute('data-prizm-overlay-finished-before-removal', 'true');
  await expect(trigger).toBeFocused();
});

test('reduced motion disables native dialog animations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/components/dialogs/dialog');
  const trigger = page.locator('prizm-dialog-service-example').getByRole('button', { name: 'Show Dialog' });
  await trigger.click();
  await expect(page.locator('prizm-dialog')).toBeVisible();
  expect(
    await page.locator('prizm-dialog').evaluate(element => getComputedStyle(element).animationDuration)
  ).toBe('0s');
  await page.keyboard.press('Escape');
  await expect(page.locator('prizm-overlay')).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('accordion preserves content while height animations finish or reverse', async ({ page }) => {
  await page.goto('/components/accordion');
  const item = page.locator('prizm-accordion-basic-example prizm-accordion-item').first();
  const content = item.locator('.accordion__content');
  const original = await content.elementHandle();
  await expect.poll(() => content.evaluate(element => element.getBoundingClientRect().height)).toBe(0);
  await item.locator('.accordion__header').click();
  await expect
    .poll(() => content.evaluate(element => element.getBoundingClientRect().height))
    .toBeGreaterThan(32);
  await content.evaluate(element =>
    Promise.all(element.getAnimations().map(animation => animation.finished))
  );
  await item.locator('.accordion__header').click();
  await expect.poll(() => content.evaluate(element => element.getBoundingClientRect().height)).toBe(0);
  expect(await original!.evaluate(element => element.isConnected)).toBe(true);
  await item.locator('.accordion__header').click();
  await item.locator('.accordion__header').click();
  await expect.poll(() => content.evaluate(element => element.getBoundingClientRect().height)).toBe(0);
});

test('navigation expands and collapses without destroying its children', async ({ page }) => {
  await page.goto('/components/navigation');
  const item = page.locator('prizm-navigation-item-expandable').first();
  const children = item.locator(':scope > .container > .expandable');
  const toggle = item.locator(':scope > .container > .nav > .nav__chevron');
  await children.evaluate(element =>
    Promise.all(element.getAnimations().map(animation => animation.finished))
  );
  const initial = await children.evaluate(element => element.getBoundingClientRect().height);
  await toggle.click();
  if (initial === 0) {
    await expect
      .poll(() => children.evaluate(element => element.getBoundingClientRect().height))
      .toBeGreaterThan(0);
  } else {
    await expect.poll(() => children.evaluate(element => element.getBoundingClientRect().height)).toBe(0);
  }
  await children.evaluate(element =>
    Promise.all(element.getAnimations().map(animation => animation.finished))
  );
  await toggle.click();
  await expect.poll(() => children.evaluate(element => element.getBoundingClientRect().height)).toBe(initial);
});
