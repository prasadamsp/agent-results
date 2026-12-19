/**
 * Device-only progress. The saved shape has game ids and stars.
 * It has no place for a child's name.
 */
const KEY = "hessen-klasse1-progress-v1";

export type GameProgress = {
  sessions: number;
  bestFirstTry: number;
  lastFirstTry: number;
  lastFinishedAt: string;
};

type Store = {
  games: Record<string, GameProgress>;
  jar?: number;
};

function emptyStore(): Store {
  return { games: {} };
}

export function loadProgress(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyStore();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !("games" in parsed)) return emptyStore();
    const games = (parsed as Store).games;
    if (!games || typeof games !== "object") return emptyStore();
    const jar = "jar" in parsed && typeof (parsed as Store).jar === "number" ? (parsed as Store).jar : undefined;
    return { games, jar };
  } catch {
    return emptyStore();
  }
}

export function progressFor(gameId: string): GameProgress | null {
  return loadProgress().games[gameId] ?? null;
}

export function recordSession(gameId: string, firstTryStars: number): void {
  const all = loadProgress();
  const prev = all.games[gameId];
  const stars = Math.max(0, Math.min(5, firstTryStars));
  const already = Object.values(all.games).reduce((sum, game) => sum + game.bestFirstTry, 0);
  all.games[gameId] = {
    sessions: (prev?.sessions ?? 0) + 1,
    bestFirstTry: Math.max(prev?.bestFirstTry ?? 0, stars),
    lastFirstTry: stars,
    lastFinishedAt: new Date().toISOString(),
  };
  const base = typeof all.jar === "number" ? all.jar : already;
  all.jar = base + stars;
  localStorage.setItem(KEY, JSON.stringify(all));
}

/** A stop opens after the previous stop has been finished once. A stop already finished stays open. */
export function stopIsOpen(gameIds: readonly string[], index: number): boolean {
  if (index <= 0) return true;
  const here = gameIds[index];
  const previous = gameIds[index - 1];
  if (here && (progressFor(here)?.sessions ?? 0) > 0) return true;
  return Boolean(previous && (progressFor(previous)?.sessions ?? 0) > 0);
}

export function starJar(): number {
  const all = loadProgress();
  if (typeof all.jar === "number") return all.jar;
  return Object.values(all.games).reduce((sum, game) => sum + game.bestFirstTry, 0);
}

export function formatWhen(iso: string): string {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
  return `${formatted} Europe/Berlin`;
}
