import { expect, test } from './fixtures';

test('checkbox has an accessible name, responds to Space, updates its form and honors disabled', async ({
  page,
}) => {
  await page.goto('/components/checkbox');
  const form = page.locator('prizm-checkbox-form-example');
  const control = form.getByRole('checkbox', { name: 'Control 1', exact: true });
  await expect(control).not.toBeChecked();
  await control.focus();
  await page.keyboard.press('Space');
  await expect(control).toBeChecked();
  await expect(form.locator('pre')).toContainText('"control1": true');
  await page.keyboard.press('Tab');
  await expect(form.getByRole('checkbox', { name: 'Control 2' })).toBeFocused();
  const disabled = page.locator('prizm-checkbox-basic-example [aria-disabled="true"]');
  await expect(disabled).toHaveAttribute('aria-checked', 'false');
  await expect(disabled).not.toHaveAttribute('tabindex', '0');
});

test('time picker applies hours and cancels without a stale value', async ({ page }) => {
  await page.goto('/components/time-picker');
  const example = page.locator('prizm-time-picker-basic-example');
  await example.locator('.z-cell').getByText('17', { exact: true }).click();
  await example.getByRole('button', { name: 'Применить', exact: true }).click();
  await expect(example).toContainText('"hours": 17');
  await example.getByRole('button', { name: 'Отменить', exact: true }).click();
  await expect(example).toContainText('null');
});

test('plain table headings and selectable rows retain their content and active state', async ({ page }) => {
  await page.goto('/components/table');
  const table = page.locator('prizm-table-basic-example table').first();
  await expect(table.getByRole('columnheader').first()).toHaveText('Код');
  await expect(table.getByRole('columnheader').nth(1)).toHaveText('Наименование');
  const rows = page.locator('prizm-table-selectable-example table').first().locator('tbody tr');
  await rows.nth(1).click();
  await expect(rows.nth(1)).toHaveAttribute('active', 'true');
  await rows.nth(2).click();
  await expect(rows.nth(2)).toHaveAttribute('active', 'true');
  await expect(rows.nth(1)).not.toHaveAttribute('active', 'true');
});

test('select renders an external item template and commits a changed value', async ({ page }) => {
  await page.goto('/components/input-select');
  const example = page.locator('prizm-select-with-list-item-template-example');
  await example.locator('prizm-input-select').click();
  await page.locator('prizm-overlay').getByText('Зеленый', { exact: true }).click();
  await expect(example.locator('b')).toHaveText('Зеленый');
  await expect(example.locator('b')).toHaveCSS('color', 'rgb(0, 128, 0)');
  await expect(page.locator('prizm-overlay')).toHaveCount(0);
});

test('language switching updates upload text, validates files and uses the local upload simulation', async ({
  page,
}) => {
  let requests = 0;
  page.on('request', request => {
    if (new URL(request.url()).pathname === '/fakeFileUpload') requests++;
  });
  await page.goto('/how-to-work/internationalization');
  const example = page.locator('prizm-language-switcher-example');
  const upload = example.locator('prizm-file-upload');
  const russian = await upload.innerText();
  await example.getByRole('button', { name: 'English', exact: true }).click();
  await expect(upload).not.toHaveText(russian);
  await expect(upload).toContainText(/upload|drag|choose/i);
  await upload
    .locator('input[type="file"]')
    .setInputFiles({ name: 'bad.txt', mimeType: 'text/plain', buffer: Buffer.from('invalid') });
  await expect(page.locator('prizm-toast-single')).toBeVisible();
  await upload.locator('input[type="file"]').setInputFiles({
    name: 'pixel.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==',
      'base64'
    ),
  });
  await expect(upload.locator('.file__full-name')).toHaveText('pixel.png');
  expect(requests).toBe(0);
  await example.getByRole('button', { name: 'Русский', exact: true }).click();
  await expect(upload).toContainText(/Перетащите|Загрузить|Выберите/);
});

test('lazy base and full icons load SVG paths after the loader', async ({ page }) => {
  await page.goto('/components/icons');
  const example = page.locator('prizm-icons-lazy-example');
  await expect(example.locator('prizm-icons svg')).toHaveCount(4);
  await expect(example.locator('prizm-icons-full svg')).toHaveCount(4);
  for (const icon of await example.locator('svg').all()) {
    await expect(icon).toBeVisible();
    expect(await icon.locator('path').first().getAttribute('d')).toBeTruthy();
  }
});

test('query-builder adds and removes a condition and preserves edited values', async ({ page }) => {
  await page.goto('/addons/query-builder');
  const example = page.locator('prizm-query-builder-basic-example');
  const fields = example.locator('input');
  await expect(fields).toHaveCount(6);
  await fields.nth(2).fill('Updated');
  await example.getByRole('button', { name: 'Добавить условие или группу', exact: true }).click();
  await page.locator('prizm-overlay').getByText('Добавить запрос', { exact: true }).click();
  await expect(fields).toHaveCount(9);
  await expect(fields.nth(5)).toHaveValue('Updated');
  await example.getByRole('button', { name: 'Удалить условие или группу', exact: true }).first().click();
  await expect(fields).toHaveCount(6);
  await expect(fields.nth(2)).toHaveValue('Updated');
});

test('query-builder reorders conditions with CDK drag and keeps input values', async ({ page }) => {
  await page.goto('/addons/query-builder');
  const example = page.locator('prizm-query-builder-basic-example');
  const handle = example.locator('[cdkdraghandle]').first();
  const target = example.locator('.query-builder__condition').nth(1);
  await handle.scrollIntoViewIfNeeded();
  const from = (await handle.boundingBox())!;
  const to = (await target.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 10, from.y + from.height / 2 + 10, { steps: 3 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height - 2, { steps: 12 });
  await page.mouse.up();
  await expect(example.locator('input').first()).toHaveValue('lastName');
  await expect(example.locator('input').nth(3)).toHaveValue('firstName');
  await expect(page.locator('.cdk-drag-preview')).toHaveCount(0);
});

test('number form disabled state blocks editing and re-enables keyboard input', async ({ page }) => {
  await page.goto('/components/input-number');
  const example = page.locator('prizm-input-number-disabled-example');
  const input = example.getByRole('spinbutton');
  const toggle = example.locator('[automation-id="update-state-button"]');
  await toggle.click();
  await expect(input).toBeDisabled();
  await toggle.click();
  await expect(input).toBeEnabled();
  await input.fill('20');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('22');
});

test('live API edits propagate into the rendered component', async ({ page }) => {
  await page.goto('/components/input/Live_demo');
  await page.locator('input[id="[label]"]').fill('Updated API label');
  await expect(page.locator('prizm-doc-demo').first()).toContainText('Updated API label');
});

for (const chart of [
  'line',
  'area',
  'column-group',
  'bar',
  'pie',
  'radar',
  'scatter',
  'treemap',
  'gauge',
  'radial-bar',
  'waterfall',
]) {
  test(`chart canvas renders with nonzero dimensions: ${chart}`, async ({ page }) => {
    await page.goto(`/charts/${chart}`);
    const canvas = page.locator('prizm-doc-example canvas').first();
    await expect(canvas).toBeVisible();
    expect((await canvas.boundingBox())!.width).toBeGreaterThan(50);
    expect((await canvas.boundingBox())!.height).toBeGreaterThan(50);
    expect(await canvas.evaluate(element => (element as HTMLCanvasElement).width)).toBeGreaterThan(50);
    await expect
      .poll(() =>
        canvas.evaluate(element => {
          const canvas = element as HTMLCanvasElement;
          const context = canvas.getContext('2d');
          if (!context) return false;
          const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
          for (let i = 0; i < pixels.length; i += 4) {
            if (pixels[i + 3] && (pixels[i] !== pixels[i + 1] || pixels[i + 1] !== pixels[i + 2]))
              return true;
          }
          return false;
        })
      )
      .toBe(true);
  });
}

test('query-builder moves a condition into and back out of a nested drop target', async ({ page }) => {
  await page.goto('/addons/query-builder');
  const example = page.locator('prizm-query-builder-basic-example');
  await example.getByRole('button', { name: 'Добавить условие или группу', exact: true }).click();
  await page.locator('prizm-overlay').getByText('Добавить вложенный запрос', { exact: true }).click();
  const lists = example.locator('.cdk-drop-list');
  await expect(lists).toHaveCount(2);
  const handle = example.locator('[cdkdraghandle]').first();
  // Keep the entire transfer path visible, including the initially empty nested list.
  await lists.nth(1).scrollIntoViewIfNeeded();
  await handle.scrollIntoViewIfNeeded();
  const from = (await handle.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 12, from.y + from.height / 2 + 12, { steps: 3 });
  await expect(page.locator('.cdk-drag-preview')).toBeVisible();
  const to = (await lists.nth(1).boundingBox())!;
  expect(to.height).toBeGreaterThan(0);
  expect(to.y + to.height / 2).toBeGreaterThan(0);
  expect(to.y + to.height / 2).toBeLessThan(page.viewportSize()!.height);
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 15 });
  // Sorting the parent list moves the nested group. Follow its updated drop region.
  await example
    .locator('.cdk-drag:not(.cdk-drag-placeholder)')
    .evaluateAll(elements =>
      Promise.all(elements.flatMap(element => element.getAnimations().map(animation => animation.finished)))
    );
  const moved = (await lists.nth(1).boundingBox())!;
  await page.mouse.move(moved.x + moved.width / 2, moved.y + moved.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(lists.nth(1).locator('input').first()).toHaveValue('firstName');
  await expect(lists.nth(1).locator('input')).toHaveCount(3);
  await expect(example.locator('.query-builder__condition input')).toHaveCount(6);
  await expect(page.locator('.cdk-drag-preview')).toHaveCount(0);
  await expect(page.locator('.cdk-drag-anchor')).toHaveCount(0);

  const nestedHandle = lists.nth(1).locator('[cdkdraghandle]').first();
  await nestedHandle.scrollIntoViewIfNeeded();
  const nested = (await nestedHandle.boundingBox())!;
  await page.mouse.move(nested.x + nested.width / 2, nested.y + nested.height / 2);
  await page.mouse.down();
  await page.mouse.move(nested.x + nested.width / 2 + 12, nested.y + nested.height / 2 + 12, { steps: 3 });
  await expect(page.locator('.cdk-drag-preview')).toBeVisible();
  const parent = (await lists.first().boundingBox())!;
  await page.mouse.move(parent.x + parent.width / 2, parent.y + 8, { steps: 15 });
  await page.mouse.up();
  await expect(lists.nth(1).locator('input')).toHaveCount(0);
  await expect(example.locator('.query-builder__condition input')).toHaveCount(6);
  await expect(example.locator('.query-builder__condition input').filter({ visible: true })).toHaveCount(6);
  await expect(page.locator('.cdk-drag-preview')).toHaveCount(0);
  await expect(page.locator('.cdk-drag-anchor')).toHaveCount(0);
});

test('flag icons contain visible SVG geometry', async ({ page }) => {
  await page.goto('/components/flag-icons');
  const icons = page.locator('prizm-flag-icons').first();
  await expect(icons.locator('svg')).toBeVisible();
  expect(await icons.locator('svg path').count()).toBeGreaterThan(0);
});

test('Setup loads Markdown fences as highlighted code', async ({ page }) => {
  await page.goto('/components/input/Setup');
  const code = page.locator('prizm-doc-code').first();
  await expect(code).toContainText('PrizmInputTextModule');
  await expect(code.locator('.hljs-keyword').first()).toBeVisible();
  expect(await code.innerText()).not.toContain('```');
});
