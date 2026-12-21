export interface Song {
  readonly id: string;
  readonly title: string;
  readonly artist: string;
  readonly aliases: string;
  readonly key: string;
  readonly chords: readonly string[];
  readonly difficulty: 'easy' | 'medium';
  readonly color: string;
  readonly source?: string;
  readonly sourceName?: string;
}

// Chord vocabulary only: no lyrics, score, rhythm or full song arrangement.
export const SONGS: readonly Song[] = [
  {
    id: 'kino-sun',
    title: 'Звезда по имени Солнце',
    artist: 'Кино',
    aliases: 'Цой Виктор Tsoi Kino',
    key: 'Am',
    chords: ['Am', 'C', 'Dm', 'G'],
    difficulty: 'easy',
    color: 'sun',
    source:
      'https://guitaristy.com/chords/rus/k-akkordy/kino/kino-zvezda-po-imeni-solnce-akkordy-dlya-gitary/',
    sourceName: 'Гитаристы',
  },
  {
    id: 'splean-exit',
    title: 'Выхода нет',
    artist: 'Сплин',
    aliases: 'Splean Сплин Васильев',
    key: 'Em',
    chords: ['Em', 'C', 'G', 'D'],
    difficulty: 'easy',
    color: 'forest',
    source: 'https://www.youtube.com/watch?v=nPGAX3oqG14',
    sourceName: 'Урок AKKORDS.PRO',
  },
  {
    id: 'oasis-wonderwall',
    title: 'Wonderwall',
    artist: 'Oasis',
    aliases: 'Оазис Gallagher',
    key: 'Em',
    chords: ['Em7', 'G', 'Dsus4', 'A7sus4', 'Cadd9'],
    difficulty: 'medium',
    color: 'blue',
    source: 'https://www.fender.com/play/courses/wonderwall/lessons/wonderwall',
    sourceName: 'Fender Play',
  },
  {
    id: 'metallica-nothing',
    title: 'Nothing Else Matters',
    artist: 'Metallica',
    aliases: 'Металлика Hetfield',
    key: 'Em',
    chords: ['Em', 'D', 'C', 'G', 'B7', 'Am'],
    difficulty: 'medium',
    color: 'wine',
    source: 'https://www.hooktheory.com/theorytab/view/metallica/nothing-else-matters',
    sourceName: 'Hooktheory',
  },

  {
    id: 'kino-cigarettes',
    artist: 'Кино',
    title: 'Пачка сигарет',
    aliases: 'Цой Tsoi Kino',
    key: 'Em',
    chords: ['Em', 'Am', 'C', 'D', 'G'],
    difficulty: 'easy',
    color: 'forest',
  },
  {
    id: 'kino-star',
    artist: 'Кино',
    title: 'Кукушка',
    aliases: 'Цой Tsoi Kino',
    key: 'Am',
    chords: ['Am', 'C', 'G', 'Dm', 'F'],
    difficulty: 'medium',
    color: 'wine',
  },
  {
    id: 'kino-change',
    artist: 'Кино',
    title: 'Перемен!',
    aliases: 'Цой Tsoi Kino',
    key: 'Em',
    chords: ['Em', 'G', 'D', 'Am', 'C'],
    difficulty: 'easy',
    color: 'sun',
  },
  {
    id: 'ddt-autumn',
    artist: 'ДДТ',
    title: 'Что такое осень',
    aliases: 'Шевчук DDT',
    key: 'Am',
    chords: ['Am', 'Dm', 'E', 'C', 'G', 'F', 'A7'],
    difficulty: 'medium',
    color: 'blue',
  },
  {
    id: 'ddt-rain',
    artist: 'ДДТ',
    title: 'Дождь',
    aliases: 'Шевчук DDT',
    key: 'Em',
    chords: ['Em', 'Am', 'D', 'G', 'C', 'B7'],
    difficulty: 'medium',
    color: 'forest',
  },
  {
    id: 'nautilus-walks',
    artist: 'Наутилус Помпилиус',
    title: 'Прогулки по воде',
    aliases: 'Бутусов Nautilus',
    key: 'Em',
    chords: ['Em', 'Am', 'B7', 'G', 'D', 'C'],
    difficulty: 'medium',
    color: 'wine',
  },
  {
    id: 'chizh-phantom',
    artist: 'Чиж и Ко',
    title: 'Фантом',
    aliases: 'Чиж Чиграков',
    key: 'Am',
    chords: ['Am', 'Dm', 'E', 'C', 'G'],
    difficulty: 'easy',
    color: 'sun',
  },
  {
    id: 'beasts',
    artist: 'Звери',
    title: 'Районы-кварталы',
    aliases: 'Рома Зверь',
    key: 'Am',
    chords: ['Am', 'Dm', 'E', 'F', 'G', 'C'],
    difficulty: 'medium',
    color: 'blue',
  },
  {
    id: 'dylan-door',
    artist: 'Bob Dylan',
    title: 'Knockin’ on Heaven’s Door',
    aliases: 'Боб Дилан knocking',
    key: 'G',
    chords: ['G', 'D', 'Am', 'C'],
    difficulty: 'easy',
    color: 'forest',
  },
  {
    id: 'marley-birds',
    artist: 'Bob Marley',
    title: 'Three Little Birds',
    aliases: 'Боб Марли',
    key: 'A',
    chords: ['A', 'D', 'E'],
    difficulty: 'easy',
    color: 'wine',
  },
  {
    id: 'king-stand',
    artist: 'Ben E. King',
    title: 'Stand by Me',
    aliases: 'Бен Кинг',
    key: 'G',
    chords: ['G', 'Em', 'C', 'D'],
    difficulty: 'easy',
    color: 'sun',
  },
  {
    id: 'beatles-let',
    artist: 'The Beatles',
    title: 'Let It Be',
    aliases: 'Битлз Маккартни',
    key: 'C',
    chords: ['C', 'G', 'Am', 'F'],
    difficulty: 'medium',
    color: 'blue',
  },
  {
    id: 'beatles-love',
    artist: 'The Beatles',
    title: 'Love Me Do',
    aliases: 'Битлз Леннон',
    key: 'G',
    chords: ['G', 'C', 'D'],
    difficulty: 'easy',
    color: 'forest',
  },
  {
    id: 'cranberries-zombie',
    artist: 'The Cranberries',
    title: 'Zombie',
    aliases: 'Крэнберриз Зомби',
    key: 'Em',
    chords: ['Em', 'C', 'G', 'D'],
    difficulty: 'easy',
    color: 'wine',
  },
  {
    id: 'radiohead-creep',
    artist: 'Radiohead',
    title: 'Creep',
    aliases: 'Радиохед',
    key: 'G',
    chords: ['G', 'B', 'C', 'Cm'],
    difficulty: 'medium',
    color: 'sun',
  },
  {
    id: 'animals-sun',
    artist: 'The Animals',
    title: 'House of the Rising Sun',
    aliases: 'Энималс',
    key: 'Am',
    chords: ['Am', 'C', 'D', 'F', 'E'],
    difficulty: 'medium',
    color: 'blue',
  },
];

export function normalizeSearch(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase('ru').replace(/ё/g, 'е').trim();
}

export function findSongs(
  query: string,
  favorites: readonly string[],
  onlyFavorites: boolean,
  easy: boolean,
): readonly Song[] {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  return SONGS.filter((song) => {
    const text = normalizeSearch(`${song.title} ${song.artist} ${song.aliases}`);
    return (
      terms.every((term) => text.includes(term)) &&
      (!onlyFavorites || favorites.includes(song.id)) &&
      (!easy || song.difficulty === 'easy')
    );
  });
}
