import { test as base, expect } from '@playwright/test';
const test = base.extend<{ applicationErrors: void }>({
  applicationErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
      });
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});
test('поиск через Prizm CVA, сброс и пустой результат', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.song-card')).toHaveCount(20);
  const input = page.getByRole('textbox', { name: 'Песня или исполнитель' });
  await input.fill('Цой');
  await expect(page.locator('.song-card')).toHaveCount(4);
  await input.fill('Цой солнце');
  await expect(page.locator('.song-card')).toHaveCount(1);
  await expect(page.locator('.song-card')).toContainText('Звезда по имени Солнце');
  await input.fill('ничего такого нет');
  await expect(page.getByText('Пока ничего не нашлось')).toBeVisible();
  await page.getByRole('button', { name: 'Сбросить фильтры' }).click();
  await expect(input).toHaveValue('');
  await expect(page.locator('.song-card')).toHaveCount(20);
});
test('фильтр сложности работает через Prizm checkbox', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Только простые аккорды', { exact: true }).click();
  await expect(page.locator('.song-card')).toHaveCount(10);
  await page.getByText('Только простые аккорды', { exact: true }).click();
  await expect(page.locator('.song-card')).toHaveCount(20);
});
test('карточка, транспонирование, отключённые границы и сброс', async ({ page }) => {
  await page.goto('/#/song/kino-sun');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Звезда по имени Солнце');
  await expect(page.locator('app-chord-diagram')).toHaveCount(4);
  await page.getByRole('button', { name: 'На полтона выше' }).click();
  await expect(page.getByTestId('key')).toHaveText('A#m');
  await expect(page.locator('app-chord-diagram figcaption').first()).toHaveText('A#m');
  for (let i = 1; i < 6; i++) await page.getByRole('button', { name: 'На полтона выше' }).click();
  await expect(page.getByRole('button', { name: 'На полтона выше' })).toBeDisabled();
  await page.getByRole('button', { name: 'Исходная тональность' }).click();
  await expect(page.getByTestId('key')).toHaveText('Am');
  await expect(page.getByRole('button', { name: 'Исходная тональность' })).toBeDisabled();
});
test('избранное переживает reload и удаляется из отдельного списка', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'В избранное: Wonderwall', exact: true }).click();
  await page.getByRole('link', { name: 'Избранное', exact: true }).click();
  await expect(page.locator('.song-card')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.song-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Убрать из избранного: Wonderwall', exact: true }).click();
  await expect(page.getByText('Здесь будут любимые песни')).toBeVisible();
});
test('диалог закрывается по Escape и возвращает фокус', async ({ page }) => {
  await page.goto('/#/song/kino-sun');
  const trigger = page.getByRole('button', { name: 'Об этой версии', exact: true });
  await trigger.click();
  await expect(page.getByRole('dialog', { name: 'Об этой версии' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Об этой версии' })).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
test('аккордеон показывает источник, а тема сохраняется после перезагрузки', async ({ page }) => {
  await page.goto('/#/song/oasis-wonderwall');
  await page.getByText('Версия и источник', { exact: true }).click();
  await expect(page.getByRole('link', { name: /Открыть источник: Fender Play/ })).toHaveAttribute(
    'href',
    'https://www.fender.com/play/courses/wonderwall/lessons/wonderwall',
  );
  await page.getByRole('button', { name: 'Включить тёмную тему' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-prizm-theme', 'dark');
  await expect
    .poll(() =>
      page
        .locator('.accordion__content')
        .first()
        .evaluate((element) => {
          const channels =
            getComputedStyle(element).backgroundColor.match(/\d+/g)?.slice(0, 3).map(Number) ?? [];
          return channels.length === 3 && channels.every((channel) => channel < 128);
        }),
    )
    .toBe(true);
  await page.reload();
  await expect(page.locator('body')).toHaveAttribute('data-prizm-theme', 'dark');
});
test('стандартный диалог замыкает фокус и закрывается кнопкой на мобильном экране', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/song/kino-sun');
  const trigger = page.getByRole('button', { name: 'Об этой версии', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Об этой версии' });
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole('button', { name: 'Понятно' });
  await close.focus();
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(page.getByRole('dialog')).toHaveCount(1);
  for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
    await page.keyboard.press(key);
    await expect
      .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)))
      .toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await close.click();
  await expect(page.locator('prizm-overlay')).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
test('неизвестная песня и повреждённые настройки не ломают приложение', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('accordnik.preferences.v1', '{broken'));
  await page.goto('/#/song/not-found');
  await expect(page.getByRole('heading', { name: 'Песня не найдена' })).toBeVisible();
  await page.getByRole('link', { name: 'Вернуться в каталог' }).click();
  await expect(page.locator('.song-card')).toHaveCount(20);
});
test('мобильный экран не обрезает каталог и аппликатуры', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.song-card')).toHaveCount(20);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('link', { name: 'Открыть: Wonderwall', exact: true }).click();
  await expect(page.locator('app-chord-diagram')).toHaveCount(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('поиск новой песни, переход к учебной версии и транспонирование', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Песня или исполнитель' }).fill('битлз');
  await expect(page.locator('.song-card')).toHaveCount(2);
  await page.getByRole('link', { name: 'Открыть: Let It Be' }).click();
  await expect(page.locator('app-chord-diagram figcaption')).toHaveText(['C', 'G', 'Am', 'F']);
  await page.getByText('Учебная версия', { exact: true }).click();
  await expect(page.getByText(/Упрощённый учебный пример/)).toBeVisible();
  await page.getByRole('button', { name: 'На полтона выше', exact: true }).click();
  await expect(page.locator('app-chord-diagram figcaption')).toHaveText(['C#', 'G#', 'A#m', 'F#']);
});

test('переход в каталог и кнопка назад синхронизируют поиск с адресом', async ({ page }) => {
  await page.goto('/#/?q=Beatles');
  const input = page.getByRole('textbox', { name: 'Песня или исполнитель' });
  await expect(page.locator('.song-card')).toHaveCount(2);
  await page.getByRole('link', { name: 'Каталог', exact: true }).click();
  await expect(input).toHaveValue('');
  await expect(page.locator('.song-card')).toHaveCount(20);
  await page.goBack();
  await expect(input).toHaveValue('Beatles');
  await expect(page.locator('.song-card')).toHaveCount(2);
});
