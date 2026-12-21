import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '../../apps/doc-pw-e2e/src/fixtures';

const { basePath, routes } = JSON.parse(
  readFileSync(resolve(__dirname, '../../dist/apps/doc/pages-routes.json'), 'utf8')
) as { basePath: string; routes: string[] };

test('all declared routes return HTTP 200 on static hosting without SPA fallback', async ({ request }) => {
  expect(routes.length).toBeGreaterThan(100);
  for (const route of routes) {
    const response = await request.get(basePath + route.slice(1));
    expect(response.status(), route).toBe(200);
    expect(await response.text()).toContain(`href="${basePath}"`);
  }
  expect((await request.get(basePath + 'missing-static-page/')).status()).toBe(404);
  expect((await request.get('/components/input/')).status()).toBe(404);
});

for (const route of [
  '',
  'components/input',
  'components/dialogs/dialog',
  'components/icons',
  'guidelines/grid',
  'how-to-work/for-developers',
]) {
  test(`static entry, reload and local assets work: ${route || 'home'}`, async ({ page }) => {
    const failures: string[] = [];
    page.on('response', response => {
      if (response.url().startsWith('http://127.0.0.1:4320/') && response.status() >= 400)
        failures.push(`${response.status()} ${response.url()}`);
    });
    const response = await page.goto(basePath + route);
    expect(response?.status()).toBe(200);
    const ready = async () => {
      if (route === 'guidelines/grid') await expect(page.locator('prizm-frame18')).toBeVisible();
      else await expect(page.getByRole('heading', { level: 1 }).first()).not.toBeEmpty();
    };
    await ready();
    await expect(page.locator('prizm-doc-root')).toBeVisible();
    expect(new URL(page.url()).pathname).toContain(basePath);
    if (route) expect(new URL(page.url()).pathname.replace(/\/$/, '')).toBe(basePath + route);
    expect((await page.reload())?.status()).toBe(200);
    await ready();
    if (route) expect(new URL(page.url()).pathname.replace(/\/$/, '')).toBe(basePath + route);
    await page.evaluate(() => document.fonts.ready);
    if (route === 'components/icons') {
      for (const family of ['prizm-base-icons', 'prizm-full-icons']) {
        const fonts = await page.evaluate(async family => {
          const loaded = await document.fonts.load(`16px ${family}`);
          return loaded.map(font => ({ family: font.family, status: font.status }));
        }, family);
        expect(fonts.length).toBeGreaterThan(0);
        expect(fonts.every(font => font.status === 'loaded')).toBe(true);
      }
    }
    if (route === 'components/input') {
      const input = page.locator('prizm-input-basic-example').getByRole('textbox');
      await input.fill('Pages consumer');
      await expect(input).toHaveValue('Pages consumer');
    }
    if (route === 'guidelines/grid') {
      const images = page.locator('prizm-frame18 img');
      expect(await images.count()).toBeGreaterThan(0);
      await expect
        .poll(() =>
          images.evaluateAll(nodes =>
            nodes.every(
              node => (node as HTMLImageElement).complete && (node as HTMLImageElement).naturalWidth > 0
            )
          )
        )
        .toBe(true);
    }
    expect(failures).toEqual([]);
  });
}

test('current version preserves the project path, query and fragment', async ({ page }) => {
  await page.goto(basePath + 'components/input?lang=en#example');
  await page.locator('prizm-version-manager .select-block tui-select').click();
  const link = page.locator('a.version-link').filter({ hasText: 'Angular 22' }).first();
  await expect(link).toHaveAttribute('href', page.url());
  const target = new URL(page.url());
  expect(target.pathname).toContain(basePath + 'components/input');
  expect(target.search).toBe('?lang=en');
  expect(target.hash).toBe('#example');
  expect((await page.request.get(target.href)).status()).toBe(200);
});

test('Accordnik supports search and direct song reload below the Pages project path', async ({ page }) => {
  const catalog = basePath + 'accordnik/';
  expect((await page.goto(catalog))?.status()).toBe(200);
  await expect(page.locator('base')).toHaveAttribute('href', catalog);
  await expect(page.locator('.song-card')).toHaveCount(20);
  // A slow lazy import must not let a pending search URL update cancel the song navigation.
  await page.route('**/*.js', async route => {
    await new Promise(resolve => setTimeout(resolve, 350));
    await route.continue();
  });
  await page.getByRole('textbox', { name: 'Песня или исполнитель' }).fill('Цой солнце');
  await page.getByRole('link', { name: 'Открыть: Звезда по имени Солнце' }).click();
  await expect(page).toHaveURL(new RegExp('/accordnik/#/song/kino-sun$'));
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.locator('app-chord-diagram')).toHaveCount(4);
  await page.getByRole('button', { name: 'На полтона выше' }).click();
  await expect(page.getByTestId('key')).toHaveText('A#m');
});

test('Angular 22 release examples load independently and provide their sources', async ({ page }) => {
  for (const id of ['accordion', 'cron']) {
    await page.goto(basePath + 'components/' + id + '/');
    await expect(page.getByRole('link', { name: 'Angular 22 live example' }).first()).toHaveAttribute(
      'href',
      'https://ifmalex.github.io' + basePath + 'examples/#' + id
    );
  }
  const url = basePath + 'examples/';
  expect((await page.goto(url + '#cron'))?.status()).toBe(200);
  await expect(page.locator('base')).toHaveAttribute('href', url);
  const cron = page.locator('#cron');
  await cron.getByRole('button', { name: 'Применить' }).click();
  await expect(cron.locator('h3 b')).toContainText('0 0 * ? * * *');
  await page.locator('#accordion').scrollIntoViewIfNeeded();
  const first = page.locator('prizm-accordion-item').first();
  await first.locator('.accordion__header').click();
  await expect
    .poll(() => first.locator('.accordion__content').evaluate(el => el.clientHeight))
    .toBeGreaterThan(0);
  const download = page.getByRole('link', { name: 'Скачать проект' });
  await expect(download).toHaveAttribute('href', 'examples.tar.gz');
  const response = await page.request.get(url + 'examples.tar.gz');
  expect(response.status()).toBe(200);
  expect((await response.body()).subarray(0, 2).toString('hex')).toBe('1f8b');
});
