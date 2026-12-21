const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const NATURAL: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const PATTERN = /^([A-G](?:#|b)?)(m7|m|maj7|7sus4|sus4|add9|7)?$/;
export type Fingering = readonly (number | null)[];
const OPEN: Record<string, Fingering> = {
  A: [null, 0, 2, 2, 2, 0],
  A7: [null, 0, 2, 0, 2, 0],
  C: [null, 3, 2, 0, 1, 0],
  G: [3, 2, 0, 0, 3, 3],
  D: [null, null, 0, 2, 3, 2],
  Am: [null, 0, 2, 2, 1, 0],
  Em: [0, 2, 2, 0, 0, 0],
  Dm: [null, null, 0, 2, 3, 1],
  E: [0, 2, 2, 1, 0, 0],
  B7: [null, 2, 1, 2, 0, 2],
  Em7: [0, 2, 2, 0, 3, 3],
  Dsus4: [null, null, 0, 2, 3, 3],
  A7sus4: [null, 0, 2, 0, 3, 3],
  Cadd9: [null, 3, 2, 0, 3, 3],
};
const SHAPES: Record<string, Fingering> = {
  '': [0, 2, 2, 1, 0, 0],
  m: [0, 2, 2, 0, 0, 0],
  m7: [0, 2, 0, 0, 0, 0],
  '7': [0, 2, 0, 1, 0, 0],
  maj7: [0, 2, 1, 1, 0, 0],
  sus4: [0, 2, 2, 2, 0, 0],
  '7sus4': [0, 2, 0, 2, 0, 0],
  add9: [0, 2, 4, 1, 0, 0],
};
const wrap = (value: number) => ((value % 12) + 12) % 12;
function parse(chord: string): { note: string; suffix: string } {
  const match = PATTERN.exec(chord);
  if (!match) throw Error(`Неизвестный аккорд: ${chord}`);
  const root = match[1]!;
  const pitch = NATURAL[root[0]!]! + (root.endsWith('#') ? 1 : root.endsWith('b') ? -1 : 0);
  return { note: NOTES[wrap(pitch)]!, suffix: match[2] ?? '' };
}
export function transpose(chord: string, semitones: number): string {
  if (!Number.isInteger(semitones)) throw Error('Транспонирование задаётся целыми полутонами');
  const { note, suffix } = parse(chord);
  return NOTES[wrap(NOTES.indexOf(note) + semitones)]! + suffix;
}
export function fingering(chord: string): Fingering {
  if (OPEN[chord]) return OPEN[chord];
  const { note, suffix } = parse(chord);
  const fret = wrap(NOTES.indexOf(note) - 4);
  return SHAPES[suffix]!.map((value) => (value === null ? null : value + fret));
}
