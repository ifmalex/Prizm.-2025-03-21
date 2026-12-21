import { describe, expect, it } from 'vitest';
import { findSongs } from './songs';
describe('Поиск каталога', () => {
  it('ищет по исполнителю, названию и псевдониму без учёта регистра', () => {
    expect(findSongs(' КИНО ', [], false, false).map((s) => s.id)).toEqual([
      'kino-sun',
      'kino-cigarettes',
      'kino-star',
      'kino-change',
    ]);
    expect(findSongs('wonderwall', [], false, false).map((s) => s.id)).toEqual([
      'oasis-wonderwall',
    ]);
    expect(findSongs('Цой солнце', [], false, false).map((s) => s.id)).toEqual(['kino-sun']);
  });
  it('комбинирует запрос, избранное и сложность', () => {
    expect(findSongs('', ['kino-sun', 'oasis-wonderwall'], true, true).map((s) => s.id)).toEqual([
      'kino-sun',
    ]);
    expect(findSongs('Metallica', [], false, true)).toEqual([]);
  });
  it('возвращает пустой результат и полный каталог при сбросе', () => {
    expect(findSongs('неизвестный исполнитель', [], false, false)).toEqual([]);
    expect(findSongs('', [], false, false)).toHaveLength(20);
  });
});
