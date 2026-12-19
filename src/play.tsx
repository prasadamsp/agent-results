import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { chime, musicMuted, setMusicMuted, speakGerman, speakGermanParts } from "./audio";
import {
  buildAnlautRounds,
  buildCountRounds,
  buildFormRounds,
  buildHouseRounds,
  buildReadRounds,
  buildSilbenRounds,
  buildSumRounds,
  jarSpeech,
  numberWord,
  placesFor,
  shapesFor,
  silbenChoices,
  type AnlautRound,
  type CountRound,
  type FormRound,
  type HouseRound,
  type PlaceKind,
  type ReadRound,
  type ShapeKind,
  type SilbeItem,
  type SumRound,
} from "./data";
import { AgainIcon, GrownupIcon, HouseIcon, LockIcon, MusicIcon, SpeakerIcon, StarIcon } from "./icons";
import { Picture, TenFrames } from "./pictures";
import { Bopsi, type BopsiMood } from "./bopsi";
import {
  LEVELS,
  levelIsOpen,
  levelProgress,
  progressFor,
  recordSession,
  starJar,
  stopIsOpen,
  type LevelId,
} from "./progress";
import { NumberHouse, PlaceCard, ShapeTile, SumScene } from "./scenes";

type StarKind = "wait" | "gold" | "soft";

type Choice = {
  id: string;
  correct: boolean;
  aria: string;
  content: ReactNode;
  hint?: string;
};

type Task = {
  id: string;
  prompt: string;
  retry: string;
  praise: string;
  promptParts?: readonly string[];
  retryParts?: readonly string[];
  layout?: "row" | "stack";
  scene: ReactNode;
  solvedScene?: ReactNode;
  payoff?: ReactNode;
  choices: Choice[];
};

function sayTask(task: Task, which: "prompt" | "retry" | "praise"): () => void {
  if (which === "prompt" && task.promptParts) return speakGermanParts(task.promptParts);
  if (which === "retry" && task.retryParts) return speakGermanParts(task.retryParts);
  const line = which === "praise" ? task.praise : which === "retry" ? task.retry : task.prompt;
  return speakGerman(line);
}

function makeAnlautTasks(rounds: AnlautRound[]): Task[] {
  return rounds.map((round, index) => ({
    id: round.item.id,
    prompt:
      index === 0
        ? `Hör zu. ${round.item.word}. Tippe den ersten Buchstaben.`
        : round.item.word,
    retry: round.item.word,
    praise: `Ja! ${round.item.letter}, ${round.item.word}.`,
    scene: <Picture id={round.item.id} />,
    payoff: (
      <p className="payoff">
        {round.item.letter} · {round.item.word}
      </p>
    ),
    choices: round.choices.map((choice) => ({
      id: choice.letter,
      correct: choice.letter === round.item.letter,
      aria: `${choice.letter}, ${choice.small}`,
      hint: choice.letter,
      content: (
        <>
          <span className="big-glyph">{choice.letter}</span>
          <span className="small-glyph">{choice.small}</span>
        </>
      ),
    })),
  }));
}

function makeCountTasks(rounds: CountRound[]): Task[] {
  return rounds.map((round, index) => ({
    id: `n-${round.n}-${index}`,
    prompt: index === 0 ? "Wie viele Punkte? Tippe die Zahl." : "Wie viele Punkte?",
    retry: "Wie viele Punkte?",
    praise: `Ja! ${numberWord(round.n)}.`,
    scene: <TenFrames n={round.n} />,
    choices: round.choices.map((value) => ({
      id: String(value),
      correct: value === round.n,
      aria: numberWord(value),
      content: <span className="big-glyph">{value}</span>,
    })),
  }));
}

const SHAPE_SPEECH: Record<ShapeKind, string> = {
  kreis: "Tippe den Kreis.",
  dreieck: "Tippe das Dreieck.",
  viereck: "Tippe das Viereck.",
  rechteck: "Tippe das Rechteck.",
};

const PLACE_SPEECH: Record<PlaceKind, string> = {
  oben: "Der Ball ist oben.",
  unten: "Der Ball ist unten.",
  links: "Der Ball ist links.",
  rechts: "Der Ball ist rechts.",
};

const SHAPE_NAME: Record<ShapeKind, string> = {
  kreis: "Kreis",
  dreieck: "Dreieck",
  viereck: "Viereck",
  rechteck: "Rechteck",
};

const PLACE_NAME: Record<PlaceKind, string> = {
  oben: "Oben",
  unten: "Unten",
  links: "Links",
  rechts: "Rechts",
};

function makeSilbenTasks(rounds: SilbeItem[], counts: number[]): Task[] {
  return rounds.map((round, index) => ({
    id: round.id,
    prompt: index === 0 ? "Hör zu. Wie viele Silben?" : "Wie viele?",
    retry: "Wie viele?",
    praise: `Ja! ${numberWord(round.count)}.`,
    promptParts:
      index === 0 ? ["Hör zu.", ...round.parts, "Wie viele Silben?"] : [...round.parts, "Wie viele?"],
    retryParts: [...round.parts],
    scene: <Picture id={round.id} />,
    payoff: <p className="payoff">{round.parts.join(" · ")}</p>,
    choices: counts.map((value) => ({
      id: String(value),
      correct: value === round.count,
      aria: numberWord(value),
      content: <span className="big-glyph">{value}</span>,
    })),
  }));
}

function makeReadTasks(rounds: ReadRound[]): Task[] {
  return rounds.map((round) => {
    if (round.kind === "word") {
      return {
        id: round.item.id,
        prompt: "Tippe das Wort.",
        retry: "Tippe das Wort.",
        praise: `Ja! ${round.item.word}.`,
        scene: <Picture id={round.item.id} />,
        payoff: <p className="payoff">{round.item.word}</p>,
        choices: round.choices.map((choice) => ({
          id: choice.id,
          correct: choice.id === round.item.id,
          aria: choice.word,
          hint: choice.word,
          content: <span className="word-glyph">{choice.word}</span>,
        })),
      };
    }
    return {
      id: round.item.id,
      prompt: "Tippe den Satz.",
      retry: "Tippe den Satz.",
      praise: `Ja! ${round.item.sentence}`,
      layout: "stack" as const,
      scene: <Picture id={round.item.picture} />,
      payoff: <p className="payoff payoff-sentence">{round.item.sentence}</p>,
      choices: round.choices.map((choice) => ({
        id: choice.id,
        correct: choice.id === round.item.id,
        aria: choice.sentence,
        hint: choice.sentence,
        content: <span className="sentence">{choice.sentence}</span>,
      })),
    };
  });
}

function makeHouseTasks(rounds: HouseRound[]): Task[] {
  return rounds.map((round) => ({
    id: `house-${round.total}-${round.known}`,
    prompt: `Das Zahlenhaus ist ${numberWord(round.total)}. ${numberWord(round.known)} und wie viele?`,
    retry: `${numberWord(round.known)} und wie viele?`,
    praise: `Ja! ${numberWord(round.known)} und ${numberWord(round.missing)} ist ${numberWord(round.total)}.`,
    scene: <NumberHouse total={round.total} known={round.known} />,
    solvedScene: <NumberHouse total={round.total} known={round.known} missing={round.missing} />,
    payoff: (
      <p className="payoff">
        {round.known} und {round.missing}
      </p>
    ),
    choices: round.choices.map((value) => ({
      id: String(value),
      correct: value === round.missing,
      aria: numberWord(value),
      content: <span className="big-glyph">{value}</span>,
    })),
  }));
}

function makeSumTasks(rounds: SumRound[]): Task[] {
  return rounds.map((round, index) => {
    const sign = round.op === "+" ? "plus" : "minus";
    const spoken = `${numberWord(round.a)} ${sign} ${numberWord(round.b)}`;
    return {
      id: `sum-${index}-${round.a}${round.op}${round.b}`,
      prompt: index === 0 ? `${spoken}. Tippe die Zahl.` : spoken,
      retry: spoken,
      praise: `Ja! ${numberWord(round.result)}.`,
      scene: <SumScene a={round.a} b={round.b} op={round.op} />,
      payoff: (
        <p className="payoff">
          {round.a} {round.op} {round.b} = {round.result}
        </p>
      ),
      choices: round.choices.map((value) => ({
        id: String(value),
        correct: value === round.result,
        aria: numberWord(value),
        content: <span className="big-glyph">{value}</span>,
      })),
    };
  });
}

function makeFormTasks(rounds: FormRound[], level: LevelId): Task[] {
  return rounds.map((round, index) => {
    if (round.kind === "shape") {
      const shapes = shapesFor(level);
      return {
        id: `shape-${round.shape}-${index}`,
        prompt: SHAPE_SPEECH[round.shape],
        retry: SHAPE_SPEECH[round.shape],
        praise: `Ja! ${SHAPE_NAME[round.shape]}.`,
        scene: <ShapeTile kind={round.shape} />,
        choices: shapes.map((shape) => ({
          id: shape,
          correct: shape === round.shape,
          aria: SHAPE_NAME[shape],
          content: <ShapeTile kind={shape} />,
        })),
      };
    }
    const places = placesFor(level);
    return {
      id: `place-${round.place}-${index}`,
      prompt: PLACE_SPEECH[round.place],
      retry: PLACE_SPEECH[round.place],
      praise: `Ja! ${PLACE_NAME[round.place]}.`,
      scene: <PlaceCard place={round.place} />,
      choices: places.map((place) => ({
        id: place,
        correct: place === round.place,
        aria: PLACE_NAME[place],
        content: <PlaceCard place={place} />,
      })),
    };
  });
}

function StarRow({ stars }: { stars: StarKind[] }) {
  return (
    <div className="star-row" data-testid="star-row" aria-hidden>
      {stars.map((kind, index) => (
        <StarIcon key={index} kind={kind} />
      ))}
    </div>
  );
}

function MusicButton() {
  const [muted, setMuted] = useState(() => musicMuted());
  return (
    <button
      type="button"
      className="icon-btn music-btn"
      aria-label={muted ? "Musik an" : "Musik aus"}
      aria-pressed={muted}
      data-testid="music-toggle"
      onClick={() => {
        const next = !muted;
        setMusicMuted(next);
        setMuted(next);
      }}
    >
      <MusicIcon muted={muted} />
    </button>
  );
}

function GameDone({
  stars,
  onAgain,
}: {
  stars: StarKind[];
  onAgain: () => void;
}) {
  const gold = stars.filter((star) => star === "gold").length;
  useEffect(() => speakGerman("Geschafft! Toll gemacht."), []);
  return (
    <div className="done" data-testid="done">
      <div className="celebrate" aria-hidden>
        {Array.from({ length: 8 }, (_, index) => (
          <span key={index} className={`burst burst-${index}`} />
        ))}
      </div>
      <Bopsi mood="cheer" size={190} />
      <StarRow stars={stars} />
      <p className="sr-only">
        {gold} von 5 Sternen beim ersten Versuch.
      </p>
      <div className="done-actions">
        <Link to="/" className="icon-btn big" aria-label="Nach Hause" data-testid="home">
          <HouseIcon />
        </Link>
        <button type="button" className="icon-btn big" onClick={onAgain} aria-label="Nochmal" data-testid="play-again">
          <AgainIcon />
        </button>
      </div>
    </div>
  );
}

function GameSession({
  gameId,
  level,
  tasks,
  onAgain,
}: {
  gameId: string;
  level: LevelId;
  tasks: Task[];
  onAgain: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [stars, setStars] = useState<StarKind[]>(() => tasks.map(() => "wait"));
  const [phase, setPhase] = useState<"play" | "done">("play");
  const [locked, setLocked] = useState(false);
  const [missed, setMissed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState<string[]>([]);
  const [mood, setMood] = useState<BopsiMood>("idle");
  const [live, setLive] = useState("");
  const task = tasks[index];
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    if (phase !== "play" || !task) return;
    return sayTask(task, "prompt");
  }, [phase, task]);

  function choose(choice: Choice) {
    if (!task || locked || wrong.includes(choice.id)) return;
    if (choice.correct) {
      const kind: StarKind = missed ? "soft" : "gold";
      const next = stars.map((star, starIndex) => (starIndex === index ? kind : star));
      setStars(next);
      setLocked(true);
      setSolved(true);
      setMood("happy");
      setLive("Richtig");
      chime("yes");
      sayTask(task, "praise");
      const gold = next.filter((star) => star === "gold").length;
      const finished = index + 1 >= tasks.length;
      if (finished) recordSession(gameId, gold, level);
      window.setTimeout(() => {
        if (!alive.current) return;
        if (finished) {
          setPhase("done");
          setMood("cheer");
          return;
        }
        setIndex(index + 1);
        setLocked(false);
        setMissed(false);
        setSolved(false);
        setWrong([]);
        setMood("idle");
      }, 1400);
      return;
    }
    setMissed(true);
    setWrong((current) => [...current, choice.id]);
    setMood("think");
    setLive("Noch einmal");
    chime("no");
    sayTask(task, "retry");
  }

  if (phase === "done" || !task) {
    return <GameDone stars={stars} onAgain={onAgain} />;
  }

  return (
    <>
      <header className="play-bar">
        <Link to="/" className="icon-btn" aria-label="Nach Hause" data-testid="home">
          <HouseIcon />
        </Link>
        <StarRow stars={stars} />
        <button
          type="button"
          className="icon-btn"
          aria-label="Nochmal hören"
          data-testid="speaker"
          onClick={() => sayTask(task, solved ? "praise" : "prompt")}
        >
          <SpeakerIcon />
        </button>
        <MusicButton />
        <Bopsi mood={mood} size={64} />
      </header>
      <div className="sr-only" aria-live="polite">
        {live}
      </div>
      <div className="stage">
        <div className="scene" data-testid={`scene-${task.id}`}>
          {solved && task.solvedScene ? task.solvedScene : task.scene}
        </div>
        {solved && task.payoff ? task.payoff : <div className="payoff payoff-spacer" aria-hidden />}
        <div
          className={
            task.layout === "stack" ? "choices choices-stack" : task.choices.length > 3 ? "choices choices-four" : "choices"
          }
        >
          {task.choices.map((choice) => {
            const isNo = wrong.includes(choice.id);
            const isYes = solved && choice.correct;
            return (
              <div className="choice-slot" key={choice.id}>
                <button
                  type="button"
                  className={`choice${isYes ? " is-yes" : ""}${isNo ? " is-no" : ""}`}
                  aria-label={choice.aria}
                  data-testid="choice"
                  data-correct={choice.correct ? "true" : "false"}
                  disabled={locked || isNo}
                  onClick={() => choose(choice)}
                >
                  {choice.content}
                </button>
                {choice.hint ? (
                  <button
                    type="button"
                    className="choice-hint"
                    aria-label="Hör das Wort"
                    data-testid="choice-hint"
                    disabled={locked}
                    onClick={() => {
                      setMissed(true);
                      speakGerman(choice.hint ?? "");
                    }}
                  >
                    <SpeakerIcon />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

function PlayShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.title = "Bopsi";
  }, []);
  return (
    <div className="sky" lang="de">
      <div className="play-column">{children}</div>
    </div>
  );
}

const PATH_STOPS: { id: string; name: string; speech: string; art: ReactNode }[] = [
  {
    id: "anlaut",
    name: "Erster Laut",
    speech: "Deutsch. Erster Laut.",
    art: (
      <>
        <Picture id="apfel" />
        <span className="stop-mark">A</span>
      </>
    ),
  },
  { id: "silben", name: "Silben", speech: "Silben.", art: <Picture id="sonne" /> },
  { id: "lesen", name: "Lesen", speech: "Lesen.", art: <Picture id="fisch" /> },
  { id: "wie-viele", name: "Wie viele?", speech: "Wie viele?", art: <TenFrames n={7} /> },
  { id: "zahlenhaus", name: "Zahlenhaus", speech: "Zahlenhaus.", art: <NumberHouse total={5} known={2} /> },
  { id: "rechnen", name: "Plus und Minus", speech: "Plus und Minus.", art: <SumScene a={3} b={2} op="+" /> },
  { id: "formen", name: "Formen", speech: "Formen.", art: <ShapeTile kind="dreieck" /> },
];

const PATH_IDS = PATH_STOPS.map((stop) => stop.id);

function StopStars({ gameId }: { gameId: string }) {
  return (
    <span className="level-stars" aria-hidden>
      {LEVELS.map((level) => {
        const filled = levelProgress(gameId, level.id)?.bestFirstTry ?? 0;
        const open = levelIsOpen(gameId, level.id);
        return (
          <span key={level.id} className={`level-star-row${open ? "" : " is-locked"}`}>
            <span className="level-tag">{level.name.charAt(0)}</span>
            {Array.from({ length: 5 }, (_, index) => (
              <StarIcon key={index} kind={index < filled ? "gold" : "wait"} />
            ))}
          </span>
        );
      })}
    </span>
  );
}

function LevelGate({
  gameId,
  title,
  onPick,
}: {
  gameId: string;
  title: string;
  onPick: (level: LevelId) => void;
}) {
  useEffect(() => {
    document.title = "Bopsi";
  }, []);
  return (
    <div className="level-gate" data-testid="level-gate">
      <div className="level-gate-bar">
        <Link to="/" className="icon-btn" aria-label="Nach Hause" data-testid="home">
          <HouseIcon />
        </Link>
        <p className="level-gate-title">{title}</p>
        <MusicButton />
      </div>
      <Bopsi mood="idle" size={110} />
      <div className="level-picks">
        {LEVELS.map((level) => {
          const open = levelIsOpen(gameId, level.id);
          const filled = levelProgress(gameId, level.id)?.bestFirstTry ?? 0;
          return (
            <button
              key={level.id}
              type="button"
              className={`level-pick${open ? "" : " is-locked"}`}
              data-testid={`level-${level.id}`}
              aria-disabled={!open}
              onClick={() => {
                speakGerman(level.speech);
                if (open) onPick(level.id);
              }}
            >
              <span className="level-pick-name">{level.name}</span>
              <span className="stop-stars">
                {Array.from({ length: 5 }, (_, index) => (
                  <StarIcon key={index} kind={index < filled ? "gold" : "wait"} />
                ))}
              </span>
              {open ? null : (
                <span className="stop-lock" aria-hidden>
                  <LockIcon />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function useLevel(gameId: string): [LevelId | null, (level: LevelId | null) => void] {
  const [level, setLevel] = useState<LevelId | null>(null);
  useEffect(() => {
    setLevel(null);
  }, [gameId]);
  return [level, setLevel];
}

export function ChildHome() {
  const navigate = useNavigate();
  const jar = starJar();
  const doneCount = PATH_IDS.filter((id) => (progressFor(id)?.sessions ?? 0) > 0).length;
  const nextIndex = PATH_IDS.findIndex((id, index) => stopIsOpen(PATH_IDS, index) && (progressFor(id)?.sessions ?? 0) < 1);
  useEffect(() => {
    document.title = "Bopsi";
  }, []);
  return (
    <div className="sky" lang="de">
      <div className="home-tools">
        <MusicButton />
        <Link to="/parents" className="grownup" aria-label="Eltern" data-testid="parents-link">
          <GrownupIcon />
        </Link>
      </div>
      <div className="play-column home-column">
        <p className="app-name">Bopsi</p>
        <div className="home-top">
          <button
            type="button"
            className="pip-speak"
            data-testid="home-speak"
            aria-label="Bopsi"
            onClick={() => speakGerman("Hallo! Ich bin Bopsi. Tippe auf den Weg.")}
          >
            <Bopsi mood="idle" size={72} />
            <span className="pip-speak-badge">
              <SpeakerIcon />
            </span>
          </button>
          <button
            type="button"
            className="jar"
            data-testid="star-jar"
            aria-label={jarSpeech(jar)}
            onClick={() => speakGerman(jarSpeech(jar))}
          >
            <span className="jar-body" aria-hidden>
              {Array.from({ length: Math.min(jar, 8) }, (_, index) => (
                <StarIcon key={index} kind="gold" />
              ))}
            </span>
            <span className="jar-count">{jar}</span>
          </button>
        </div>
        <p className="area-now" data-testid="area-klasse-1">
          Klasse 1
        </p>
        <p className="path-progress" data-testid="path-progress">
          {doneCount} von 7
        </p>
        <ol className="path" data-testid="picture-path">
          {PATH_STOPS.map((stop, index) => {
            const open = stopIsOpen(PATH_IDS, index);
            const done = (progressFor(stop.id)?.sessions ?? 0) > 0;
            const next = index === nextIndex;
            return (
              <li key={stop.id} className={index % 2 === 1 ? "path-right" : "path-left"}>
                <div className="stop-row">
                  <button
                    type="button"
                    className={`stop${open ? "" : " is-locked"}${done ? " is-done" : ""}${next ? " is-next" : ""}`}
                    data-testid={`path-${stop.id}`}
                    aria-label={stop.speech}
                    aria-disabled={!open}
                    onClick={() => {
                      if (!open) {
                        speakGerman(stop.speech);
                        return;
                      }
                      navigate(`/play/${stop.id}`);
                    }}
                  >
                    <span className="stop-art">{stop.art}</span>
                    <span className="stop-copy">
                      <span className="stop-name">{stop.name}</span>
                      <StopStars gameId={stop.id} />
                    </span>
                    {open ? null : (
                      <span className="stop-lock" aria-hidden>
                        <LockIcon />
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    className="mini-speaker"
                    aria-label={stop.speech}
                    onClick={() => speakGerman(stop.speech)}
                  >
                    <SpeakerIcon />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="later-areas" data-testid="later-areas">
          <p className="later-label">Später</p>
          <div className="later-row">
            {[2, 3, 4, 5].map((grade) => (
              <button
                key={grade}
                type="button"
                className="later-class"
                data-testid={`area-klasse-${grade}`}
                aria-label={`Klasse ${grade}, später`}
                onClick={() => speakGerman(`Klasse ${grade} kommt später.`)}
              >
                Klasse {grade}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LevelGame({
  gameId,
  title,
  make,
}: {
  gameId: string;
  title: string;
  make: (level: LevelId) => Task[];
}) {
  const [level, setLevel] = useLevel(gameId);
  const [nonce, setNonce] = useState(0);
  return (
    <PlayShell>
      {level ? (
        <LevelSession
          key={`${level}-${nonce}`}
          gameId={gameId}
          level={level}
          make={make}
          onAgain={() => setNonce((value) => value + 1)}
        />
      ) : (
        <LevelGate gameId={gameId} title={title} onPick={setLevel} />
      )}
    </PlayShell>
  );
}

function LevelSession({
  gameId,
  level,
  make,
  onAgain,
}: {
  gameId: string;
  level: LevelId;
  make: (level: LevelId) => Task[];
  onAgain: () => void;
}) {
  const [tasks] = useState(() => make(level));
  return <GameSession gameId={gameId} level={level} tasks={tasks} onAgain={onAgain} />;
}

export function AnlautGame() {
  return <LevelGame gameId="anlaut" title="Erster Laut" make={(level) => makeAnlautTasks(buildAnlautRounds(5, level))} />;
}

export function CountGame() {
  return <LevelGame gameId="wie-viele" title="Wie viele?" make={(level) => makeCountTasks(buildCountRounds(level))} />;
}

export function SilbenGame() {
  return (
    <LevelGame
      gameId="silben"
      title="Silben"
      make={(level) => makeSilbenTasks(buildSilbenRounds(5, level), silbenChoices(level))}
    />
  );
}

export function ReadGame() {
  return <LevelGame gameId="lesen" title="Lesen" make={(level) => makeReadTasks(buildReadRounds(level))} />;
}

export function HouseGame() {
  return <LevelGame gameId="zahlenhaus" title="Zahlenhaus" make={(level) => makeHouseTasks(buildHouseRounds(level))} />;
}

export function SumGame() {
  return <LevelGame gameId="rechnen" title="Plus und Minus" make={(level) => makeSumTasks(buildSumRounds(level))} />;
}

export function FormGame() {
  return <LevelGame gameId="formen" title="Formen" make={(level) => makeFormTasks(buildFormRounds(level), level)} />;
}

export function NotFound() {
  useEffect(() => {
    return speakGerman("Tippe auf Bopsi.");
  }, []);
  return (
    <div className="sky" lang="de">
      <div className="play-column home-column">
        <Bopsi mood="think" size={160} />
        <div className="done-actions">
          <Link to="/" className="icon-btn big" aria-label="Nach Hause" data-testid="lost-home">
            <HouseIcon />
          </Link>
          <Link to="/parents" className="icon-btn big" aria-label="Eltern" data-testid="lost-parents">
            <GrownupIcon />
          </Link>
        </div>
        <p className="lost-note">This page is empty. Tap the frog’s house to play, or the person icon for parents.</p>
      </div>
    </div>
  );
}
