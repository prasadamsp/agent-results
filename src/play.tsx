import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { chime, speakGerman } from "./audio";
import {
  buildAnlautRounds,
  buildCountRounds,
  numberWord,
  type AnlautRound,
  type CountRound,
} from "./data";
import { AgainIcon, GrownupIcon, HouseIcon, SpeakerIcon, StarIcon } from "./icons";
import { Picture, TenFrames } from "./pictures";
import { Pip, type PipMood } from "./pip";
import { recordSession } from "./progress";

type StarKind = "wait" | "gold" | "soft";

type Choice = {
  id: string;
  correct: boolean;
  aria: string;
  content: ReactNode;
};

type Task = {
  id: string;
  prompt: string;
  retry: string;
  praise: string;
  scene: ReactNode;
  payoff?: ReactNode;
  choices: Choice[];
};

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

function StarRow({ stars }: { stars: StarKind[] }) {
  return (
    <div className="star-row" data-testid="star-row" aria-hidden>
      {stars.map((kind, index) => (
        <StarIcon key={index} kind={kind} />
      ))}
    </div>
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
      <Pip mood="cheer" size={190} />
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
  tasks,
  onAgain,
}: {
  gameId: string;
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
  const [mood, setMood] = useState<PipMood>("idle");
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
    return speakGerman(task.prompt);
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
      speakGerman(task.praise);
      const gold = next.filter((star) => star === "gold").length;
      const finished = index + 1 >= tasks.length;
      if (finished) recordSession(gameId, gold);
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
    speakGerman(task.retry);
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
          onClick={() => speakGerman(solved ? task.praise : task.prompt)}
        >
          <SpeakerIcon />
        </button>
        <Pip mood={mood} size={64} />
      </header>
      <div className="sr-only" aria-live="polite">
        {live}
      </div>
      <div className="stage">
        <div className="scene" data-testid={`scene-${task.id}`}>
          {task.scene}
        </div>
        {solved && task.payoff ? task.payoff : <div className="payoff payoff-spacer" aria-hidden />}
        <div className="choices">
          {task.choices.map((choice) => {
            const isNo = wrong.includes(choice.id);
            const isYes = solved && choice.correct;
            return (
              <button
                key={choice.id}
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
            );
          })}
        </div>
      </div>
    </>
  );
}

function PlayShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.title = "Klasse 1";
  }, []);
  return (
    <div className="sky" lang="de">
      <div className="play-column">{children}</div>
    </div>
  );
}

export function ChildHome() {
  const navigate = useNavigate();
  useEffect(() => {
    document.title = "Klasse 1";
  }, []);
  return (
    <div className="sky" lang="de">
      <Link to="/parents" className="grownup" aria-label="Eltern" data-testid="parents-link">
        <GrownupIcon />
      </Link>
      <div className="play-column home-column">
        <button
          type="button"
          className="pip-speak"
          data-testid="home-speak"
          aria-label="Hör zu"
          onClick={() => speakGerman("Tippe auf A für Deutsch. Tippe auf die Punkte für Mathe.")}
        >
          <Pip mood="idle" size={176} />
          <span className="pip-speak-badge">
            <SpeakerIcon />
          </span>
        </button>
        <div className="doors">
          <div className="door-wrap">
            <button
              type="button"
              className="door door-deutsch"
              data-testid="door-anlaut"
              aria-label="Deutsch. Erster Laut."
              onClick={() => navigate("/play/anlaut")}
            >
              <Picture id="apfel" />
              <span className="door-mark" aria-hidden>
                A
              </span>
            </button>
            <button
              type="button"
              className="mini-speaker"
              aria-label="Hör zu: Deutsch, erster Laut"
              onClick={() => speakGerman("Deutsch. Erster Laut.")}
            >
              <SpeakerIcon />
            </button>
          </div>
          <div className="door-wrap">
            <button
              type="button"
              className="door door-math"
              data-testid="door-count"
              aria-label="Mathe. Wie viele?"
              onClick={() => navigate("/play/wie-viele")}
            >
              <TenFrames n={7} />
            </button>
            <button
              type="button"
              className="mini-speaker"
              aria-label="Hör zu: Mathe, wie viele"
              onClick={() => speakGerman("Mathe. Wie viele?")}
            >
              <SpeakerIcon />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AnlautGame() {
  const [nonce, setNonce] = useState(0);
  return (
    <PlayShell>
      <AnlautSession key={nonce} onAgain={() => setNonce((value) => value + 1)} />
    </PlayShell>
  );
}

function AnlautSession({ onAgain }: { onAgain: () => void }) {
  const [tasks] = useState(() => makeAnlautTasks(buildAnlautRounds()));
  return <GameSession gameId="anlaut" tasks={tasks} onAgain={onAgain} />;
}

export function CountGame() {
  const [nonce, setNonce] = useState(0);
  return (
    <PlayShell>
      <CountSession key={nonce} onAgain={() => setNonce((value) => value + 1)} />
    </PlayShell>
  );
}

function CountSession({ onAgain }: { onAgain: () => void }) {
  const [tasks] = useState(() => makeCountTasks(buildCountRounds()));
  return <GameSession gameId="wie-viele" tasks={tasks} onAgain={onAgain} />;
}

export function NotFound() {
  useEffect(() => {
    return speakGerman("Tippe auf Pip.");
  }, []);
  return (
    <div className="sky" lang="de">
      <div className="play-column home-column">
        <Pip mood="think" size={160} />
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
