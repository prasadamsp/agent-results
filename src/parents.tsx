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
import { formatWhen, progressFor } from "./progress";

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

function ProgressLine({ gameId }: { gameId: string }) {
  const saved = progressFor(gameId);
  if (!saved) {
    return (
      <p className="progress-line" data-testid={`progress-${gameId}`}>
        Not finished yet.
      </p>
    );
  }
  const times = saved.sessions === 1 ? "1 time" : `${saved.sessions} times`;
  return (
    <p className="progress-line" data-testid={`progress-${gameId}`}>
      Finished {times}. Best {saved.bestFirstTry} of 5 first-try stars. Last time {saved.lastFirstTry} of 5,{" "}
      {formatWhen(saved.lastFinishedAt)}.
    </p>
  );
}

export function ParentHome() {
  useTitle(`For parents · ${APP_NAME}`);
  return (
    <>
      <p className="hello">For Adhira’s parents</p>
      <h1>Bopsi</h1>
      <p className="lede">
        Bopsi is the frog. Your child can play along Bopsi’s picture path: first sounds, speaking beats, first words,
        how many, a number house, plus and minus, then shapes. This page is the map for adults, in the same order.
        Klasse 1 is the first area. Classes 2 to 5 will come later, and those games are not in the app yet. The games
        are for any Hessen Klasse 1 family. Nothing is saved under a child’s name.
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
