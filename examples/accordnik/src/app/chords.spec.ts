import { describe, expect, it } from 'vitest';
import { fingering, transpose } from './chords';
import { SONGS } from './songs';
describe('Транспонирование и аппликатуры', () => {
  it('поднимает и опускает ноту, сохраняя вид аккорда', () => {
    expect(transpose('Am', 1)).toBe('A#m');
    expect(transpose('Am', -2)).toBe('Gm');
    expect(transpose('Dsus4', 2)).toBe('Esus4');
    expect(transpose('Cadd9', -1)).toBe('Badd9');
  });
  it('корректно пересекает границу октавы и разрешает энгармонические ноты', () => {
    expect(transpose('B7', 1)).toBe('C7');
    expect(transpose('Cb', 0)).toBe('B');
    expect(transpose('E#', 0)).toBe('F');
    expect(transpose('Gb', 0)).toBe('F#');
  });
  it('сохраняет аккорд после полного оборота и обратного сдвига', () => {
    for (const song of SONGS)
      for (const chord of song.chords) {
        expect(transpose(chord, 12)).toBe(chord);
        for (let step = -6; step <= 6; step++)
          expect(transpose(transpose(chord, step), -step)).toBe(chord);
      }
  });
  it('отклоняет неизвестные обозначения и дробный сдвиг', () => {
    expect(() => transpose('Hm', 1)).toThrow();
    expect(() => transpose('C', 0.5)).toThrow();
  });
  it('сохраняет открытую аппликатуру Am и заглушённую шестую струну', () => {
    expect(fingering('Am')).toEqual([null, 0, 2, 2, 1, 0]);
  });
  it('генерирует физически корректные ноты аккордов во всех 12 тональностях', () => {
    const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const tuning = [4, 9, 2, 7, 11, 4];
    const qualities: Record<string, number[]> = {
      '': [0, 4, 7],
      m: [0, 3, 7],
      m7: [0, 3, 7, 10],
      '7': [0, 4, 7, 10],
      maj7: [0, 4, 7, 11],
      sus4: [0, 5, 7],
      '7sus4': [0, 5, 7, 10],
      add9: [0, 2, 4, 7],
    };
    for (const [root, note] of notes.entries())
      for (const [suffix, intervals] of Object.entries(qualities)) {
        const shape = fingering(note + suffix);
        const sounding = new Set(
          shape.flatMap((fret, index) =>
            fret === null ? [] : [(((tuning[index]! + fret - root) % 12) + 12) % 12],
          ),
        );
        expect(
          [...sounding].sort((a, b) => a - b),
          note + suffix,
        ).toEqual(intervals);
      }
  });
});
