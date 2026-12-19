import { useEffect } from "react";
import { Link, NavLink, Outlet, useParams } from "react-router-dom";
import {
  homeworkRule,
  instructionWords,
  sources,
  topicById,
  topics,
  type SubjectId,
} from "./data";
import { APP_NAME } from "./app-identity";
import { formatWhen, levelIsOpen, levelProgress } from "./progress";

const LEVEL_NOTES: Record<string, string> = {
  anlaut:
    "Leicht is the current first-sound game, with letters such as A, B, and M. Mittel uses Sch, St, and Sp. Schwer adds Ch and Pf, still as the first sound of a spoken word. These clusters are classroom sounds. Kapitel 6.2 does not list them.",
  silben:
    "Leicht uses short words of one to three beats. Mittel uses longer words, up to four beats. Schwer uses longer words, up to five beats. The child still taps how many beats.",
  lesen:
    "Leicht is a picture word, then a very short sentence. Mittel uses a slightly longer sentence, such as a colour. Schwer uses a longer sentence. The words are the pictures in the games, not an official Klasse 1 list.",
  "wie-viele":
    "Leicht is the current counting game, which already includes some numbers up to 20. Mittel and Schwer stay at or under 20 and use more of the teen numbers, with closer wrong answers. The app does not go past 20.",
  zahlenhaus:
    "Leicht splits a roof from 5 to 10. Mittel uses larger roofs, up to 14. Schwer uses roofs up to 20. Zahlenhaus is still a worksheet drawing, not a Kerncurriculum heading.",
  rechnen:
    "Leicht is the current plus and minus game, with at least one sum that crosses a ten. Mittel uses more of those crossing sums and differences. Schwer makes every round cross a ten, with answers still from 1 to 20.",
  formen:
    "Leicht uses Kreis, Dreieck, Viereck, and oben, unten, links. Mittel and Schwer add Rechteck and rechts. Kapitel 6.2 does not name these shapes.",
};

function useTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

export function ParentLayout() {
  return (
    <div className="parents" lang="en">
      <header className="parent-bar">
        <Link to="/" className="play-back">
          Play
        </Link>
        <nav className="parent-nav">
          <NavLink to="/parents" end>
            Home
          </NavLink>
          <NavLink to="/parents/about">About</NavLink>
          <NavLink to="/parents/privacy">Privacy</NavLink>
        </nav>
      </header>
      <main className="parent-main">
        <Outlet />
      </main>
      <footer className="parent-foot">
        <p>
          Sources: Hessisches Kultusministerium, Kerncurriculum Deutsch and Mathematik, Primarstufe, 2011.{" "}
          <Link to="/parents/about">Read the gaps</Link>.
        </p>
      </footer>
    </div>
  );
}

function levelLine(gameId: string, level: "leicht" | "mittel" | "schwer", label: string): string {
  const saved = levelProgress(gameId, level);
  if (!saved) {
    if (level === "leicht") return `${label}: not finished yet.`;
    if (!levelIsOpen(gameId, level)) return `${label}: still locked.`;
    return `${label}: open, not finished yet.`;
  }
  const times = saved.sessions === 1 ? "1 time" : `${saved.sessions} times`;
  return `${label}: finished ${times}. Best ${saved.bestFirstTry} of 5. Last time ${saved.lastFirstTry} of 5, ${formatWhen(saved.lastFinishedAt)}.`;
}

function ProgressLine({ gameId }: { gameId: string }) {
  return (
    <div className="progress-line" data-testid={`progress-${gameId}`}>
      <p>{levelLine(gameId, "leicht", "Leicht")}</p>
      <p>{levelLine(gameId, "mittel", "Mittel")}</p>
      <p>{levelLine(gameId, "schwer", "Schwer")}</p>
    </div>
  );
}

export function ParentHome() {
  useTitle(`For parents · ${APP_NAME}`);
  return (
    <>
      <p className="hello">For Adhira’s parents</p>
      <h1>Bopsi</h1>
      <p className="lede">
        Bopsi is the frog. Your child follows a picture path: first sounds, speaking beats, first words, how many, a
        number house, plus and minus, then shapes. The next stop opens after the one before it is finished. Each game
        has three levels: Leicht, Mittel, and Schwer. Mittel opens after a Leicht finish with at least 3 first-try
        stars. Schwer opens after Mittel with at least 3 first-try stars. This page is the map for adults, in the same
        order. Klasse 1 is the first area. Classes 2 to 5 come later. The games are for any Hessen Klasse 1 family.
        Nothing is saved under a child’s name.
      </p>
      <section className="rule" aria-labelledby="areas-title">
        <h2 id="areas-title">Class areas</h2>
        <ul className="area-list">
          <li>
            <strong>Klasse 1</strong>
            <span>Open now. Seven picture-path games.</span>
          </li>
          <li>
            <strong>Klasse 2</strong>
            <span>Later. Not in the app yet.</span>
          </li>
          <li>
            <strong>Klasse 3</strong>
            <span>Later. Not in the app yet.</span>
          </li>
          <li>
            <strong>Klasse 4</strong>
            <span>Later. Not in the app yet.</span>
          </li>
          <li>
            <strong>Klasse 5</strong>
            <span>Later. Not in the app yet.</span>
          </li>
        </ul>
      </section>
      <section className="rule" aria-labelledby="rule-title">
        <h2 id="rule-title">What to leave for the teacher</h2>
        <p>{homeworkRule}</p>
      </section>
      <div className="topic-list">
        {topics.map((topic) => (
          <article key={topic.id} className={`topic-card topic-${topic.subject}`}>
            <p className="kicker">{topic.subject === "deutsch" ? "Deutsch" : "Mathematik"}</p>
            <h2>
              <Link to={`/parents/${topic.subject}/${topic.id}`}>{topic.title}</Link>
            </h2>
            <p className="german-term">{topic.german}</p>
            <ProgressLine gameId={topic.gameId} />
            <p>
              <Link className="text-link" to={`/play/${topic.gameId}`}>
                Open the game
              </Link>
            </p>
          </article>
        ))}
      </div>
      <section aria-labelledby="words-title">
        <h2 id="words-title">Words printed on the sheet</h2>
        <p>These are the usual instructions. They are worksheet German. The Kerncurriculum does not use them as topic titles.</p>
        <ul className="word-list">
          {instructionWords.map((word) => (
            <li key={word.de}>
              <strong>{word.de}</strong>
              <span>{word.en}</span>
              <span className="word-note">{word.note}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

export function TopicPage() {
  const { subject = "", topicId = "" } = useParams();
  const topic = topicById(subject, topicId);
  useTitle(topic ? `${topic.title} · ${APP_NAME}` : `No card · ${APP_NAME}`);

  if (!topic || (subject !== "deutsch" && subject !== "mathematik")) {
    return (
      <div className="empty-card" data-testid="empty-topic">
        <h1>No card here</h1>
        <p>This topic is not in the companion yet.</p>
        <p>
          <Link to="/parents">Back to the parent home</Link>
        </p>
      </div>
    );
  }

  const subjectLabel: Record<SubjectId, string> = {
    deutsch: "Deutsch",
    mathematik: "Mathematik",
  };

  return (
    <article className={`topic-page topic-${topic.subject}`}>
      <p className="kicker">{subjectLabel[topic.subject]}</p>
      <h1>{topic.title}</h1>
      <p className="german-term">{topic.german}</p>
      <p className="area">{topic.area}</p>
      <ProgressLine gameId={topic.gameId} />
      <p>
        <Link className="button-link" to={`/play/${topic.gameId}`}>
          Open the game
        </Link>
      </p>
      <section>
        <h2>What this is</h2>
        <p>{topic.what}</p>
      </section>
      <section>
        <h2>Leicht, Mittel, and Schwer</h2>
        <p>{LEVEL_NOTES[topic.gameId]}</p>
      </section>
      <aside className="thin">
        <h2>Where the Hessen source is thin</h2>
        <p>{topic.thin}</p>
      </aside>
      <section>
        <h2>Words on a typical worksheet</h2>
        <ul className="word-list">
          {topic.words.map((word) => (
            <li key={word.de}>
              <strong>{word.de}</strong>
              <span>{word.en}</span>
              <span className="word-note">{word.note}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>About ten minutes at home</h2>
        <p>{topic.atHome}</p>
      </section>
      <section>
        <h2>What to leave for the teacher</h2>
        <p>{homeworkRule}</p>
        <p className="one-line">
          One line you can write: <q>{topic.forTeacher}</q>
        </p>
      </section>
      <p className="source-line">{topic.source}</p>
    </article>
  );
}

export function PrivacyPage() {
  useTitle(`Privacy policy · ${APP_NAME}`);
  return (
    <article className="about">
      <h1>Privacy policy</h1>
      <p>{APP_NAME}</p>
      <p>This privacy policy is for the app {APP_NAME}.</p>
      <p>
        The app does not collect, store, or share personal data. It has no account, no ads, no analytics, and no
        tracking. It does not ask for a child’s name. It does not use the camera, the microphone, location, contacts,
        or the advertising ID.
      </p>
      <p>
        Star progress stays on the device, in the app’s local storage. Uninstalling the app deletes that progress. The
        developer cannot see it.
      </p>
      <p>
        The app does not send data to the developer or to anyone else. It does not make network calls. Curriculum
        source addresses are shown as text on the parent pages. The app does not open them.
      </p>
      <p>
        German speech plays recordings bundled in the app. If a recording is missing, the app may use a German
        text-to-speech voice on the device. The app does not record speech.
      </p>
      <p>
        Questions about this policy can be sent to the developer email shown on the Google Play listing for {APP_NAME}.
      </p>
    </article>
  );
}

export function AboutPage() {
  useTitle(`About · ${APP_NAME}`);
  return (
    <article className="about">
      <h1>About these cards</h1>
      <p>
        Bopsi is a parent and child companion for Hessen primary school. Klasse 1 Deutsch and Mathematik is the first
        area. Classes 2 to 5 are not built yet. It is not a site of the Hessisches Kultusministerium. The games are
        original. The path is first sounds, speaking beats, first words, counting to 20, a number house, plus and
        minus, then shapes and place.
      </p>
      <h2>What the plans actually say</h2>
      <p>
        The binding standards in both Kerncurricula are written for the end of Jahrgangsstufe 4. Years 1 and 2 share
        one short section, Kapitel 6.2. That section is not a week-by-week plan, and it does not name Anlauttabelle,
        Zahlenhaus, or Zehnerübergang. Kapitel 6.3 in Mathematik orients some content to year 2 or year 4 and says the
        order is not fixed. The counting game stops at 20 because a Leitfaden example uses that range, and the card
        says so.
      </p>
      <p>
        Bopsi speaks with bundled German recordings. If a line has no recording, the browser may use a German
        <code>de-DE</code> voice, and the Android app may use a German text-to-speech voice. If neither is available, the
        pictures, letters, dots, and a soft chime still carry the game.
      </p>
      <h2>Sources</h2>
      <ul className="source-list">
        {sources.map((source) => (
          <li key={source.href}>
            <strong>{source.title}</strong>
            <span>{source.href}</span>
            <span>{source.detail}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
