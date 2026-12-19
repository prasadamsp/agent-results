import type { LevelId } from "./progress";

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

export const anlautMittel: readonly AnlautItem[] = [
  { id: "schaf", word: "Schaf", letter: "Sch", small: "sch" },
  { id: "schuh", word: "Schuh", letter: "Sch", small: "sch" },
  { id: "stern", word: "Stern", letter: "St", small: "st" },
  { id: "stift", word: "Stift", letter: "St", small: "st" },
  { id: "spinne", word: "Spinne", letter: "Sp", small: "sp" },
  { id: "spiegel", word: "Spiegel", letter: "Sp", small: "sp" },
];

export const anlautSchwer: readonly AnlautItem[] = [
  { id: "schere", word: "Schere", letter: "Sch", small: "sch" },
  { id: "stuhl", word: "Stuhl", letter: "St", small: "st" },
  { id: "pferd", word: "Pferd", letter: "Pf", small: "pf" },
  { id: "chor", word: "Chor", letter: "Ch", small: "ch" },
  { id: "pflaume", word: "Pflaume", letter: "Pf", small: "pf" },
];

function anlautPool(level: LevelId): readonly AnlautItem[] {
  if (level === "mittel") return anlautMittel;
  if (level === "schwer") return anlautSchwer;
  return anlautItems;
}

export function buildAnlautRounds(count = 5, level: LevelId = "leicht"): AnlautRound[] {
  const pool = anlautPool(level);
  const letters = [...new Map(pool.map((item) => [item.letter, item])).values()];
  return shuffle(pool)
    .slice(0, count)
    .map((item) => {
      const others = shuffle(letters.filter((entry) => entry.letter !== item.letter)).slice(0, 2);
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

function closeChoices(n: number): number[] {
  const pool = shuffle([n - 1, n + 1, n - 2, n + 2].filter((value) => value >= 1 && value <= 20 && value !== n));
  return shuffle([n, ...pool.slice(0, 2)]);
}

export function buildCountRounds(level: LevelId = "leicht"): CountRound[] {
  const small = [1, 2, 3, 4, 5];
  const mid = [6, 7, 8, 9, 10];
  const teen = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
  const picked =
    level === "schwer"
      ? shuffle(teen).slice(0, 5)
      : level === "mittel"
        ? [pickOne(mid), ...shuffle(teen).slice(0, 4)]
        : [pickOne(small), pickOne(mid), ...shuffle(teen).slice(0, 3)];
  return shuffle(picked).map((n) => ({ n, choices: level === "leicht" ? choicesFor(n) : closeChoices(n) }));
}

export type SilbeItem = {
  id: string;
  word: string;
  parts: readonly string[];
  count: 1 | 2 | 3 | 4 | 5;
};

export const silbeItems: readonly SilbeItem[] = [
  { id: "ball", word: "Ball", parts: ["Ball"], count: 1 },
  { id: "haus", word: "Haus", parts: ["Haus"], count: 1 },
  { id: "mond", word: "Mond", parts: ["Mond"], count: 1 },
  { id: "apfel", word: "Apfel", parts: ["Ap", "fel"], count: 2 },
  { id: "sonne", word: "Sonne", parts: ["Son", "ne"], count: 2 },
  { id: "auto", word: "Auto", parts: ["Au", "to"], count: 2 },
  { id: "blume", word: "Blume", parts: ["Blu", "me"], count: 2 },
  { id: "banane", word: "Banane", parts: ["Ba", "na", "ne"], count: 3 },
  { id: "tomate", word: "Tomate", parts: ["To", "ma", "te"], count: 3 },
  { id: "elefant", word: "Elefant", parts: ["E", "le", "fant"], count: 3 },
];

export const silbeMittel: readonly SilbeItem[] = [
  { id: "erdbeere", word: "Erdbeere", parts: ["Erd", "bee", "re"], count: 3 },
  { id: "ananas", word: "Ananas", parts: ["A", "na", "nas"], count: 3 },
  { id: "schokolade", word: "Schokolade", parts: ["Scho", "ko", "la", "de"], count: 4 },
  { id: "elefanten", word: "Elefanten", parts: ["E", "le", "fan", "ten"], count: 4 },
  { id: "regenbogen", word: "Regenbogen", parts: ["Re", "gen", "bo", "gen"], count: 4 },
  { id: "waschbaer", word: "Waschbär", parts: ["Wasch", "bär"], count: 2 },
];

export const silbeSchwer: readonly SilbeItem[] = [
  { id: "lokomotive", word: "Lokomotive", parts: ["Lo", "ko", "mo", "ti", "ve"], count: 5 },
  { id: "marienkaefer", word: "Marienkäfer", parts: ["Ma", "ri", "en", "kä", "fer"], count: 5 },
  { id: "feuerwehr", word: "Feuerwehr", parts: ["Feu", "er", "wehr"], count: 3 },
  { id: "schmetterling", word: "Schmetterling", parts: ["Schmet", "ter", "ling"], count: 3 },
  { id: "waschmaschine", word: "Waschmaschine", parts: ["Wasch", "ma", "schi", "ne"], count: 4 },
  { id: "hubschrauber", word: "Hubschrauber", parts: ["Hub", "schrau", "ber"], count: 3 },
  { id: "kindergarten", word: "Kindergarten", parts: ["Kin", "der", "gar", "ten"], count: 4 },
];

export function silbenFor(level: LevelId): readonly SilbeItem[] {
  if (level === "mittel") return silbeMittel;
  if (level === "schwer") return silbeSchwer;
  return silbeItems;
}

export function silbenChoices(level: LevelId): number[] {
  if (level === "mittel") return [2, 3, 4];
  if (level === "schwer") return [3, 4, 5];
  return [1, 2, 3];
}

export function buildSilbenRounds(count = 5, level: LevelId = "leicht"): SilbeItem[] {
  const pool = silbenFor(level);
  if (level === "leicht") {
    const by = (beats: 1 | 2 | 3) => pool.filter((item) => item.count === beats);
    const picked = [pickOne(by(1)), pickOne(by(2)), pickOne(by(3))];
    const rest = shuffle(pool.filter((item) => !picked.includes(item)));
    return shuffle([...picked, ...rest.slice(0, count - picked.length)]).slice(0, count);
  }
  return shuffle(pool).slice(0, count);
}

export type ReadWord = { id: string; word: string };

export const readWords: readonly ReadWord[] = [
  { id: "ball", word: "Ball" },
  { id: "haus", word: "Haus" },
  { id: "mond", word: "Mond" },
  { id: "fisch", word: "Fisch" },
  { id: "sonne", word: "Sonne" },
  { id: "rose", word: "Rose" },
  { id: "auto", word: "Auto" },
];

export type ReadSentence = { id: string; sentence: string; picture: string };

export const readSentences: readonly ReadSentence[] = [
  { id: "s-ball", sentence: "Das ist ein Ball.", picture: "ball" },
  { id: "s-haus", sentence: "Das ist ein Haus.", picture: "haus" },
  { id: "s-mond", sentence: "Das ist ein Mond.", picture: "mond" },
  { id: "s-fisch", sentence: "Das ist ein Fisch.", picture: "fisch" },
  { id: "s-sonne", sentence: "Das ist die Sonne.", picture: "sonne" },
  { id: "s-rose", sentence: "Das ist eine Rose.", picture: "rose" },
  { id: "s-auto", sentence: "Das ist ein Auto.", picture: "auto" },
];

export type ReadRound =
  | { kind: "word"; item: ReadWord; choices: ReadWord[] }
  | { kind: "sentence"; item: ReadSentence; choices: ReadSentence[] };

export const readMittel: readonly ReadSentence[] = [
  { id: "m-ball", sentence: "Der Ball ist rot.", picture: "ball" },
  { id: "m-sonne", sentence: "Die Sonne ist gelb.", picture: "sonne" },
  { id: "m-haus", sentence: "Das Haus ist groß.", picture: "haus" },
  { id: "m-fisch", sentence: "Der Fisch ist blau.", picture: "fisch" },
  { id: "m-rose", sentence: "Die Rose ist rot.", picture: "rose" },
];

export const readSchwer: readonly ReadSentence[] = [
  { id: "h-ball", sentence: "Der Ball liegt im Gras.", picture: "ball" },
  { id: "h-sonne", sentence: "Die Sonne scheint am Himmel.", picture: "sonne" },
  { id: "h-fisch", sentence: "Der Fisch schwimmt im Wasser.", picture: "fisch" },
  { id: "h-rose", sentence: "Die Rose steht im Garten.", picture: "rose" },
  { id: "h-auto", sentence: "Das Auto fährt auf der Straße.", picture: "auto" },
];

export function buildReadRounds(level: LevelId = "leicht"): ReadRound[] {
  if (level !== "leicht") {
    const lines = level === "mittel" ? readMittel : readSchwer;
    return shuffle(lines)
      .slice(0, 5)
      .map((item) => {
        const others = shuffle(lines.filter((line) => line.id !== item.id)).slice(0, 2);
        return { kind: "sentence" as const, item, choices: shuffle([item, ...others]) };
      });
  }
  const words = shuffle(readWords)
    .slice(0, 3)
    .map((item) => {
      const others = shuffle(readWords.filter((word) => word.id !== item.id)).slice(0, 2);
      return { kind: "word" as const, item, choices: shuffle([item, ...others]) };
    });
  const sentences = shuffle(readSentences)
    .slice(0, 2)
    .map((item) => {
      const others = shuffle(readSentences.filter((line) => line.id !== item.id)).slice(0, 2);
      return { kind: "sentence" as const, item, choices: shuffle([item, ...others]) };
    });
  return [...words, ...sentences];
}

export type HouseRound = {
  total: number;
  known: number;
  missing: number;
  choices: number[];
};

function nearChoices(n: number, max: number): number[] {
  const pool = shuffle([n - 1, n + 1, n - 2, n + 2].filter((value) => value >= 0 && value <= max && value !== n));
  const chosen = [n];
  for (const value of pool) {
    if (chosen.length === 3) break;
    chosen.push(value);
  }
  let extra = 0;
  while (chosen.length < 3) {
    if (!chosen.includes(extra)) chosen.push(extra);
    extra += 1;
  }
  return shuffle(chosen);
}

export function buildHouseRounds(level: LevelId = "leicht"): HouseRound[] {
  const roofs = level === "schwer" ? [12, 14, 15, 16, 18, 20] : level === "mittel" ? [8, 10, 11, 12, 14] : [5, 6, 7, 8, 9, 10];
  const maxMissing = level === "leicht" ? 10 : 20;
  return shuffle(roofs)
    .slice(0, 5)
    .map((total) => {
      const known = 1 + Math.floor(Math.random() * (total - 1));
      const missing = total - known;
      return { total, known, missing, choices: nearChoices(missing, maxMissing) };
    });
}

export type SumOp = "+" | "-";

export type SumRound = {
  a: number;
  b: number;
  op: SumOp;
  result: number;
  choices: number[];
};

const SUM_SEEDS: readonly { a: number; b: number; op: SumOp }[] = [
  { a: 3, b: 2, op: "+" },
  { a: 6, b: 3, op: "+" },
  { a: 4, b: 4, op: "+" },
  { a: 8, b: 5, op: "+" },
  { a: 9, b: 4, op: "+" },
  { a: 7, b: 6, op: "+" },
  { a: 7, b: 2, op: "-" },
  { a: 10, b: 4, op: "-" },
  { a: 14, b: 3, op: "-" },
  { a: 12, b: 5, op: "-" },
  { a: 15, b: 6, op: "-" },
  { a: 11, b: 2, op: "-" },
];

const SUM_MITTEL: readonly { a: number; b: number; op: SumOp }[] = [
  { a: 8, b: 5, op: "+" },
  { a: 9, b: 4, op: "+" },
  { a: 7, b: 6, op: "+" },
  { a: 6, b: 7, op: "+" },
  { a: 8, b: 7, op: "+" },
  { a: 12, b: 5, op: "-" },
  { a: 14, b: 6, op: "-" },
  { a: 13, b: 5, op: "-" },
];

const SUM_SCHWER: readonly { a: number; b: number; op: SumOp }[] = [
  { a: 9, b: 8, op: "+" },
  { a: 8, b: 6, op: "+" },
  { a: 7, b: 8, op: "+" },
  { a: 9, b: 6, op: "+" },
  { a: 15, b: 7, op: "-" },
  { a: 16, b: 8, op: "-" },
  { a: 13, b: 6, op: "-" },
  { a: 14, b: 8, op: "-" },
];

export function buildSumRounds(level: LevelId = "leicht"): SumRound[] {
  if (level !== "leicht") {
    const seeds = shuffle(level === "mittel" ? SUM_MITTEL : SUM_SCHWER).slice(0, 5);
    return seeds.map((seed) => {
      const result = seed.op === "+" ? seed.a + seed.b : seed.a - seed.b;
      return { ...seed, result, choices: level === "schwer" ? closeChoices(result) : choicesFor(result) };
    });
  }
  const pool = shuffle(SUM_SEEDS);
  const crosses = (seed: (typeof SUM_SEEDS)[number]) => seed.op === "+" && seed.a < 10 && seed.a + seed.b > 10;
  const chosen = [
    pool.find(crosses),
    pool.find((seed) => seed.op === "-"),
    pool.find((seed) => seed.op === "+" && !crosses(seed)),
  ].filter((seed): seed is (typeof SUM_SEEDS)[number] => Boolean(seed));
  for (const seed of pool) {
    if (chosen.length === 5) break;
    if (!chosen.includes(seed)) chosen.push(seed);
  }
  return shuffle(chosen).map((seed) => {
    const result = seed.op === "+" ? seed.a + seed.b : seed.a - seed.b;
    return { ...seed, result, choices: choicesFor(result) };
  });
}

export type ShapeKind = "kreis" | "dreieck" | "viereck" | "rechteck";
export type PlaceKind = "oben" | "unten" | "links" | "rechts";

export type FormRound = { kind: "shape"; shape: ShapeKind } | { kind: "place"; place: PlaceKind };

export function shapesFor(level: LevelId): ShapeKind[] {
  if (level === "leicht") return ["kreis", "dreieck", "viereck"];
  return ["kreis", "dreieck", "viereck", "rechteck"];
}

export function placesFor(level: LevelId): PlaceKind[] {
  if (level === "leicht") return ["oben", "unten", "links"];
  return ["oben", "unten", "links", "rechts"];
}

export function buildFormRounds(level: LevelId = "leicht"): FormRound[] {
  const shapes = shuffle(shapesFor(level));
  const places = shuffle(placesFor(level)).slice(0, level === "leicht" ? 2 : 2);
  const pickedShapes = level === "schwer" ? shapes : shapes.slice(0, 3);
  return [
    ...pickedShapes.map((shape) => ({ kind: "shape" as const, shape })),
    ...places.map((place) => ({ kind: "place" as const, place })),
  ].slice(0, 5);
}

export function jarSpeech(n: number): string {
  if (n <= 0) return "Noch keine Sterne.";
  if (n === 1) return "Ein Stern.";
  if (n <= 20) {
    const word = numberWord(n);
    return `${word.charAt(0).toUpperCase()}${word.slice(1)} Sterne.`;
  }
  return "Viele Sterne.";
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
    what: "In years 1 and 2, written German is the centre of Deutsch. Children learn the Lautprinzip der Schrift: a letter of the Latin alphabet stands for a sound, and that sound has a place in the word. Bopsi says a word and shows a picture. Your child taps the letter of the first sound.",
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
    id: "silben",
    gameId: "silben",
    subject: "deutsch",
    title: "Speaking beats",
    german: "Silben · Wortbausteine",
    area: "Jahre 1 und 2, Schrift",
    what: "In years 1 and 2, children work with Laut, Buchstabe, Alphabet, Wortbausteine, Wörter, and Wortarten. A Silbe is a speaking beat. Bopsi says a word in beats. Your child taps how many, without seeing the number first.",
    words: [
      {
        de: "Silben klatschen",
        en: "Clap the beats",
        note: "Clap once for each speaking beat. A worksheet instruction, not a Kerncurriculum heading.",
      },
      {
        de: "Silbentrennung",
        en: "Splitting into syllables",
        note: "Named in the spelling-norms content field for the whole Grundschule, beside Großschreibung and Satzschlusszeichen. Not dated to Klasse 1.",
      },
    ],
    atHome: "About ten minutes. Say three short words. Clap once for each beat. Your child copies the claps and says how many. Use your home language to ask. Keep the German word beside it.",
    forTeacher: "Adult clapped the word. Child said how many beats.",
    thin: "Kapitel 6.2 names Wortbausteine. It does not set a Silben week for Klasse 1. Silbentrennung sits in the spelling norms for the whole primary stage, in Kapitel 6.1, not as a Klasse 1 unit.",
    source: "Kerncurriculum Deutsch, Primarstufe (2011), Kapitel 6.2, and the Schreibnormen content field in Kapitel 6.1.",
  },
  {
    id: "lesen",
    gameId: "lesen",
    subject: "deutsch",
    title: "First words",
    german: "Sichtwortschatz · Lesen",
    area: "Jahre 1 und 2, Lesen",
    what: "Kapitel 6.2 says technical reading comes first: a Sichtwortschatz, words recognized on sight, and noticing a short group of words. Understanding a whole text grows with that. This game shows a picture. Your child taps the written word, then a very short sentence. Bopsi does not say the target word until the tap is right.",
    words: [
      {
        de: "Lies",
        en: "Read",
        note: "Read what is printed. A speaker on each choice reads it aloud and counts as another try.",
      },
      {
        de: "Schreibe",
        en: "Write",
        note: "On a sheet, the child writes the word. The pencil stays in their hand.",
      },
    ],
    atHome: "About ten minutes. Read one sentence of a picture book aloud. Point to one word they have met, such as Ball. Ask them to find that word. If they cannot yet, you read it and they point to the picture.",
    forTeacher: "Adult read the sentence. Child pointed to the word.",
    thin: "The Leitfaden says early reading can begin from a text that was read aloud, and the child need not read it yet. Kapitel 6.2 does not list which words belong in Klasse 1. These words are the pictures in the games, not an official word list.",
    source: "Kerncurriculum Deutsch, Primarstufe (2011), Kapitel 6.2. The heard-text note is from Leitfaden Deutsch, Primarstufe (2011).",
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
        note: "A drawing that splits one number into two parts. Its own game on the path. Not a word in the Kerncurriculum.",
      },
      {
        de: "Zehnerübergang",
        en: "Crossing a ten",
        note: "A sum or difference that goes past a ten, such as 8+5. The plus and minus game includes one. Not a word in the Kerncurriculum.",
      },
    ],
    atHome: "About ten minutes. Put out up to twenty spoons. Your child lines up ten, then the extras, and says how many. Talk in your home language. If you know the German number, say it once after they do. Leave the school sheet for them.",
    forTeacher: "Adult set out the spoons. Child counted.",
    thin: "The Kerncurriculum sets no Klasse 1 ceiling of 20. Kapitel 6.3 is an orientation, not a timetable: Jahrgangsstufe 2 toward the Zahlenraum bis 100, and Jahrgangsstufe 4 toward 1.000.000. The Leitfaden Mathematik (2011), in its example on arithmetische Muster, says children find their way in the ranges up to 20 and up to 100 before one puzzle. This game uses 1 to 20 for that reason. Zahlenhaus and Zehnerübergang are worksheet words, not Kerncurriculum headings.",
    source:
      "Kerncurriculum Mathematik, Primarstufe (2011), Kapitel 6.2 and 6.3. The ranges “bis 20” and “bis 100” are from Leitfaden Mathematik, Primarstufe (2011), the arithmetische Muster example.",
  },
  {
    id: "zahlenhaus",
    gameId: "zahlenhaus",
    subject: "mathematik",
    title: "Number house",
    german: "Zahlenhaus · Zahlzerlegungen",
    area: "Zahl und Operation",
    what: "A Zahlenhaus is a drawing that splits one number into two parts. The roof is the whole, from 5 to 10. One room is filled. Your child taps the other part. The empty room stays blank until the answer.",
    words: [
      {
        de: "Zahlenhaus",
        en: "Number house",
        note: "The worksheet drawing. Not a word in the Kerncurriculum.",
      },
      {
        de: "Zerlege",
        en: "Split the number",
        note: "The instruction printed beside a number house.",
      },
    ],
    atHome: "About ten minutes. Pick a number up to 10. Your child shows it as two groups of spoons and says both groups. Say the German numbers if you know them, after they do. Leave the school sheet for them.",
    forTeacher: "Adult chose the number. Child split it.",
    thin: "The Kerncurriculum does not name Zahlenhaus. The Leitfaden Mathematik, in the arithmetische Muster example, talks about Zahlzerlegungen and the basic facts of adding (Einspluseins). Splitting numbers up to 10 is the usual first house on a worksheet. It is not a Klasse 1 rule in the Kerncurriculum.",
    source: "Leitfaden Mathematik, Primarstufe (2011), the arithmetische Muster example. Kerncurriculum Mathematik, Kapitel 6.2, names Zahlvorstellungen and Zahlbeziehungen and does not name this drawing.",
  },
  {
    id: "rechnen",
    gameId: "rechnen",
    subject: "mathematik",
    title: "Plus and minus",
    german: "Plus und Minus · Grundrechenarten",
    area: "Zahl und Operation",
    what: "Years 1 and 2 are described as learning the Grundrechenarten. This game is only plus and minus, with answers from 0 to 20. Dots show the story. At least one sum crosses a ten, such as 8+5.",
    words: [
      {
        de: "Rechne",
        en: "Work it out",
        note: "The usual instruction above a sum.",
      },
      {
        de: "Plus",
        en: "Plus",
        note: "Add the two groups.",
      },
      {
        de: "Minus",
        en: "Minus",
        note: "Take some away. The dots after the minus sign are the ones that left.",
      },
      {
        de: "Zehnerübergang",
        en: "Crossing a ten",
        note: "A sum or difference that goes past a ten. A worksheet word, not a Kerncurriculum heading.",
      },
    ],
    atHome: "About ten minutes. Tell a tiny story in your home language: three spoons, and two more. Your child says how many now. Then take some away. Leave the sheet for them.",
    forTeacher: "Adult told the story. Child said the number.",
    thin: "Kapitel 6.2 names the Grundrechenarten as a group and does not say that plus and minus belong to Klasse 1 while the others wait. Kapitel 6.3 lists addition, subtraction, multiplication, and division with no year attached. Written methods are part of the content toward the end of year 4. Zehnerübergang is not in the Kerncurriculum.",
    source: "Kerncurriculum Mathematik, Primarstufe (2011), Kapitel 6.2 and 6.3.",
  },
  {
    id: "formen",
    gameId: "formen",
    subject: "mathematik",
    title: "Shapes and place",
    german: "Kreis, Dreieck, Viereck · Raum und Form",
    area: "Raum und Form",
    what: "Bopsi names a shape, or says where the ball is: oben, unten, or links. Every shape is the same colour, so the outline is the cue. Your child taps that picture.",
    words: [
      {
        de: "Male",
        en: "Draw or colour",
        note: "On a sheet, the child colours the named shape.",
      },
      {
        de: "Kreise ein",
        en: "Circle it",
        note: "The child circles the shape or the place.",
      },
      {
        de: "Kreis",
        en: "Circle",
        note: "A round shape. Named here as a worksheet word.",
      },
      {
        de: "Dreieck",
        en: "Triangle",
        note: "Three sides.",
      },
      {
        de: "Viereck",
        en: "Four-sided shape",
        note: "The word used on many sheets for a square or rectangle.",
      },
      {
        de: "oben",
        en: "above",
        note: "The ball is over the box.",
      },
      {
        de: "unten",
        en: "below",
        note: "The ball is under the box.",
      },
      {
        de: "links",
        en: "on the left",
        note: "The ball is to the left of the box.",
      },
    ],
    atHome: "About ten minutes. Find a plate, a book, and something triangular. Your child points when you say the German shape word, and you say your home language beside it. Then put a spoon above the book, or under it, and ask where it is.",
    forTeacher: "Adult named the shape. Child pointed.",
    thin: "Kapitel 6.2 for years 1 and 2 names finding your way in space and on a flat picture, symmetry, and simple drawing tools. It does not name Kreis, Dreieck, or Viereck. Those shapes sit in the Raum und Form content field for the whole Grundschule, beside area and volume, which are not Klasse 1 work. oben, unten, and links are worksheet words for position.",
    source: "Kerncurriculum Mathematik, Primarstufe (2011), Kapitel 6.2, and the Raum und Form content field.",
  },
];

export const instructionWords: readonly WordGloss[] = [
  { de: "Lies", en: "Read", note: "Read what is on the page. You can read it aloud if they are still learning." },
  { de: "Schreibe", en: "Write", note: "The child writes. The pencil stays in their hand." },
  { de: "Kreise ein", en: "Circle it", note: "Draw a circle around the right picture, letter, or number." },
  { de: "Rechne", en: "Work it out", note: "Do the calculation. Ask “how did you do it?” rather than filling the answer in." },
  { de: "Male", en: "Draw or colour", note: "Draw or colour. Not a maths answer by itself." },
  { de: "Verbinde", en: "Join", note: "Draw a line from one thing to its match." },
  { de: "Silben klatschen", en: "Clap the beats", note: "Clap once for each speaking beat in a word." },
  { de: "Zerlege", en: "Split the number", note: "Show one number as two parts, often inside a Zahlenhaus." },
  { de: "Plus", en: "Plus", note: "Add. The sheet may also print a plus sign." },
  { de: "Minus", en: "Minus", note: "Take away. The sheet may also print a minus sign." },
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
