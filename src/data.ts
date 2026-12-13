export type SubjectId = "deutsch" | "mathematik";

export type AnlautItem = {
  id: string;
  word: string;
  letter: string;
  small: string;
};

export const anlautItems: readonly AnlautItem[] = [
  { id: "apfel", word: "Apfel", letter: "A", small: "a" },
  { id: "ball", word: "Ball", letter: "B", small: "b" },
  { id: "ente", word: "Ente", letter: "E", small: "e" },
  { id: "fisch", word: "Fisch", letter: "F", small: "f" },
  { id: "haus", word: "Haus", letter: "H", small: "h" },
  { id: "igel", word: "Igel", letter: "I", small: "i" },
  { id: "lampe", word: "Lampe", letter: "L", small: "l" },
  { id: "mond", word: "Mond", letter: "M", small: "m" },
  { id: "nest", word: "Nest", letter: "N", small: "n" },
  { id: "oma", word: "Oma", letter: "O", small: "o" },
  { id: "rose", word: "Rose", letter: "R", small: "r" },
  { id: "sonne", word: "Sonne", letter: "S", small: "s" },
];

export type AnlautRound = {
  item: AnlautItem;
  choices: AnlautItem[];
};

export type CountRound = {
  n: number;
  choices: number[];
};

export function shuffle<T>(list: readonly T[]): T[] {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = next[i] as T;
    next[i] = next[j] as T;
    next[j] = swap;
  }
  return next;
}

function pickOne<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)] as T;
}

export function buildAnlautRounds(count = 5): AnlautRound[] {
  return shuffle(anlautItems)
    .slice(0, count)
    .map((item) => {
      const others = shuffle(anlautItems.filter((entry) => entry.letter !== item.letter)).slice(0, 2);
      return { item, choices: shuffle([item, ...others]) };
    });
}

const NUMBER_WORDS = [
  "",
  "eins",
  "zwei",
  "drei",
  "vier",
  "fünf",
  "sechs",
  "sieben",
  "acht",
  "neun",
  "zehn",
  "elf",
  "zwölf",
  "dreizehn",
  "vierzehn",
  "fünfzehn",
  "sechzehn",
  "siebzehn",
  "achtzehn",
  "neunzehn",
  "zwanzig",
] as const;

export function numberWord(n: number): string {
  return NUMBER_WORDS[n] ?? String(n);
}

function choicesFor(n: number): number[] {
  const pool = shuffle(
    [n - 1, n + 1, n - 2, n + 2, n - 10, n + 10].filter((value) => value >= 1 && value <= 20 && value !== n),
  );
  const chosen = [n];
  for (const value of pool) {
    if (chosen.length === 3) break;
    chosen.push(value);
  }
  let extra = 1;
  while (chosen.length < 3) {
    if (!chosen.includes(extra)) chosen.push(extra);
    extra += 1;
  }
  return shuffle(chosen);
}

export function buildCountRounds(): CountRound[] {
  const small = [1, 2, 3, 4, 5];
  const mid = [6, 7, 8, 9, 10];
  const teen = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  const picked = [pickOne(small), pickOne(mid), ...shuffle(teen).slice(0, 3)];
  return shuffle(picked).map((n) => ({ n, choices: choicesFor(n) }));
}

export type WordGloss = {
  de: string;
  en: string;
  note: string;
};

export type Topic = {
  id: string;
  gameId: string;
  subject: SubjectId;
  title: string;
  german: string;
  area: string;
  what: string;
  words: WordGloss[];
  atHome: string;
  forTeacher: string;
  thin: string;
  source: string;
};

export const topics: readonly Topic[] = [
  {
    id: "anlaut",
    gameId: "anlaut",
    subject: "deutsch",
    title: "First sound",
    german: "Anlaut · Lautprinzip der Schrift",
    area: "Jahre 1 und 2, Schrift",
    what: "In years 1 and 2, written German is the centre of Deutsch. Children learn the Lautprinzip der Schrift: a letter of the Latin alphabet stands for a sound, and that sound has a place in the word. Pip says a word and shows a picture. Your child taps the letter of the first sound.",
    words: [
      {
        de: "Anlauttabelle",
        en: "First-sound chart",
        note: "A picture, the first sound, and a letter. A worksheet word. Kapitel 6.2 does not use this name.",
      },
      {
        de: "Kreise ein",
        en: "Circle it",
        note: "The child circles the letter on a sheet.",
      },
      {
        de: "Schreibe",
        en: "Write",
        note: "The child writes the letter. You do not write it for them.",
      },
      {
        de: "Lies",
        en: "Read",
        note: "Sometimes printed beside a word. The game speaks the word, so reading it is not required.",
      },
    ],
    atHome: "About ten minutes. Point to three things you can both see. Say the German word if you know it, and your home language beside it. Ask only for the first sound. Stop while it still feels easy. Any school sheet stays theirs to mark.",
    forTeacher: "Adult said the word. Child chose the letter.",
    thin: "Kapitel 6.2 covers years 1 and 2 in one short section. It does not split Klasse 1 into weeks, and it does not name Anlaut or Anlauttabelle. The longer reading and spelling standards are written for the end of Jahrgangsstufe 4.",
    source: "Kerncurriculum Deutsch, Primarstufe (2011), Kapitel 6.2.",
  },
  {
    id: "wie-viele",
    gameId: "wie-viele",
    subject: "mathematik",
    title: "How many",
    german: "Wie viele? · Zahlvorstellungen",
    area: "Zahl und Operation",
    what: "Years 1 and 2 build Zahlvorstellungen and Zahlbeziehungen: a feel for how many, and how a number sits beside its neighbours. The dots are grouped in tens. A full frame is ten. Your child taps the number.",
    words: [
      {
        de: "Wie viele?",
        en: "How many?",
        note: "The question on this game and on many counting sheets.",
      },
      {
        de: "Kreise ein",
        en: "Circle it",
        note: "The child circles the number on a sheet.",
      },
      {
        de: "Rechne",
        en: "Work it out",
        note: "More often printed on a sum than on a pure count.",
      },
      {
        de: "Zahlenhaus",
        en: "Number house",
        note: "A drawing that splits one number into two parts. A later game. Not a word in the Kerncurriculum.",
      },
      {
        de: "Zehnerübergang",
        en: "Crossing a ten",
        note: "A sum or difference that goes past a ten, such as 8+5. Not a word in the Kerncurriculum, and not this game.",
      },
    ],
    atHome: "About ten minutes. Put out up to twenty spoons. Your child lines up ten, then the extras, and says how many. Talk in your home language. If you know the German number, say it once after they do. Leave the school sheet for them.",
    forTeacher: "Adult set out the spoons. Child counted.",
    thin: "The Kerncurriculum sets no Klasse 1 ceiling of 20. Kapitel 6.3 is an orientation, not a timetable: Jahrgangsstufe 2 toward the Zahlenraum bis 100, and Jahrgangsstufe 4 toward 1.000.000. The Leitfaden Mathematik (2011), in its example on arithmetische Muster, says children find their way in the ranges up to 20 and up to 100 before one puzzle. This game uses 1 to 20 for that reason. Zahlenhaus and Zehnerübergang are worksheet words, not Kerncurriculum headings.",
    source:
      "Kerncurriculum Mathematik, Primarstufe (2011), Kapitel 6.2 and 6.3. The ranges “bis 20” and “bis 100” are from Leitfaden Mathematik, Primarstufe (2011), the arithmetische Muster example.",
  },
];

export const instructionWords: readonly WordGloss[] = [
  { de: "Lies", en: "Read", note: "Read what is on the page. You can read it aloud if they are still learning." },
  { de: "Schreibe", en: "Write", note: "The child writes. The pencil stays in their hand." },
  { de: "Kreise ein", en: "Circle it", note: "Draw a circle around the right picture, letter, or number." },
  { de: "Rechne", en: "Work it out", note: "Do the calculation. Ask “how did you do it?” rather than filling the answer in." },
  { de: "Male", en: "Draw or colour", note: "Draw or colour. Not a maths answer by itself." },
  { de: "Verbinde", en: "Join", note: "Draw a line from one thing to its match." },
];

export const homeworkRule =
  "The child does the written school work. These games are extra play, not a sheet to hand in. If an adult helped with a school sheet, add one line on the paper.";

export type SourceLink = {
  title: string;
  href: string;
  detail: string;
};

export const sources: readonly SourceLink[] = [
  {
    title: "Kerncurricula Primarstufe",
    href: "https://kultus.hessen.de/unterricht/kerncurricula-und-lehrplaene/kerncurricula/kerncurricula-primarstufe",
    detail:
      "Hessisches Kultusministerium. Read on 13 December 2026. This page still links the 2011 Deutsch and Mathematik files below.",
  },
  {
    title: "Kerncurriculum Deutsch, Primarstufe (2011)",
    href: "https://kultus.hessen.de/sites/kultus.hessen.de/files/2021-06/kc_deutsch_prst_2011_1.pdf",
    detail: "Bildungsstandards und Inhaltsfelder. Years 1 and 2 share Kapitel 6.2. Standards for the end of Jahrgangsstufe 4 are in Kapitel 6.1.",
  },
  {
    title: "Kerncurriculum Mathematik, Primarstufe (2011)",
    href: "https://kultus.hessen.de/sites/kultus.hessen.de/files/2021-06/kc_mathematik_prst_2011.pdf",
    detail: "Five Leitideen. Kapitel 6.2 is years 1 and 2. Kapitel 6.3 orients some content to Jahrgangsstufe 2 or 4 and says that is not a fixed order.",
  },
  {
    title: "Leitfaden Deutsch, Primarstufe (2011)",
    href: "https://kultus.hessen.de/sites/kultus.hessen.de/files/2021-06/leitfaden_deutsch1.pdf",
    detail: "Orientation for teachers, not a second list of standards. Early reading can start from a text that was read aloud.",
  },
  {
    title: "Leitfaden Mathematik, Primarstufe (2011)",
    href: "https://kultus.hessen.de/sites/kultus.hessen.de/files/2021-06/leitfaden_mathematik1.pdf",
    detail: "Orientation for teachers. The “up to 20” and “up to 100” line used on the counting card comes from the arithmetische Muster example.",
  },
];

export function topicById(subject: string, id: string): Topic | undefined {
  return topics.find((topic) => topic.subject === subject && topic.id === id);
}

export function topicsFor(subject: SubjectId): Topic[] {
  return topics.filter((topic) => topic.subject === subject);
}
