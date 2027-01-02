import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import { TOPICS, parseSolved } from "../course";
import { newPilot } from "../course/autopilot";
import { newGame } from "../course/bb84";
import { SCREENS, parseFirst } from "../course/puzzles";
import { parseTaskLink, type Target } from "../course/share";
import { usesSphere, type Topic } from "../course/task";
import type { ThreeSphere } from "../render/ThreeSphere";
import { FlatSphere } from "./FlatSphere";
import { Lab } from "./Lab";
import { Puzzles } from "./Puzzles";
import { TopicPage, type Place } from "./TopicPage";
import type { Scene } from "./scene";
import { t, type Lang } from "./strings";
import { Topics } from "./Topics";

const savedLang = (): Lang => {
  try {
    const saved = localStorage.getItem("qubit-lab:lang");
    if (saved === "en" || saved === "uk") return saved;
  } catch { /* storage can be blocked */ }
  return navigator.language.startsWith("uk") ? "uk" : "en";
};

/** A list of known task ids kept in the browser. */
const savedIds = (key: string) => {
  try {
    return parseSolved(localStorage.getItem(key));
  } catch {
    return [];
  }
};

const savedFirst = () => {
  try {
    return parseFirst(localStorage.getItem("qubit-lab:puzzles"));
  } catch {
    return {};
  }
};

/** The puzzle screen last shown, so that a reload keeps the explanation in view. */
const savedScreen = (first: Record<string, unknown>) => {
  try {
    const saved = localStorage.getItem("qubit-lab:screen");
    if (saved !== null && /^\d$/.test(saved) && Number(saved) <= SCREENS.length) return Number(saved);
  } catch { /* storage can be blocked */ }
  const open = SCREENS.findIndex((s) => s.puzzles.some((p) => first[p.id] === undefined));
  return open < 0 ? SCREENS.length : open;
};

const placeFor = (target: Target): Place => ({ part: target.part, lesson: 0, task: target.task, visual: false });

export function App() {
  const [linked] = useState(() => parseTaskLink(location.hash));
  const [challenged, setChallenged] = useState(linked?.id ?? null);
  const [visit, setVisit] = useState(0);
  const [game, setGame] = useState(() => newGame(Math.random));
  const [pilot, setPilot] = useState(newPilot);
  // Not stored: after a reload an opened or missed task can be counted again.
  const [peeked, setPeeked] = useState<string[]>([]);
  const [solved, setSolved] = useState<string[]>(() => savedIds("qubit-lab:solved"));
  // Held here so that visiting the free lab does not lose the reader's place.
  const [topicId, setTopicId] = useState<Topic["id"]>(linked?.topic ?? "qubit");
  const [places, setPlaces] = useState<Partial<Record<Topic["id"], Place>>>(linked ? { [linked.topic]: placeFor(linked) } : {});
  const topic = TOPICS.find((item) => item.id === topicId)!;
  const place = places[topicId] ?? { part: "learn", lesson: 0, task: 0, visual: false };
  const [lang, setLang] = useState<Lang>(savedLang);
  // A friend's link goes straight to its task; everyone else starts with the puzzles.
  const [mode, setMode] = useState<"puzzles" | "topics" | "topic" | "lab">(linked ? "topic" : "puzzles");
  const [first, setFirst] = useState(savedFirst);
  const [screen, setScreen] = useState(() => savedScreen(first));
  const [hidden, setHidden] = useState(false);
  const [scene, setScene] = useState<Scene>({ path: [[0, 0, 1]] });
  const [noWebgl, setNoWebgl] = useState(false);
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const flat = noWebgl || lost;
  const host = useRef<HTMLDivElement>(null);
  const sphere = useRef<ThreeSphere | null>(null);
  // The topic list and pages with nothing to draw have no sphere;
  // tasks show it only when asked, without moving the text.
  const open = place.part === "learn" ? null : place.part === "challenge" ? topic.challenge : topic.practice[place.task]!;
  const step = topic.lesson[place.lesson]!;
  const noSphere = open ? !usesSphere(open) : !!(step.strip || step.pair);
  const layout = mode === "puzzles" ? (screen >= SCREENS.length ? "reading" : hidden ? "task off" : "task")
    : mode === "topics" || (mode === "topic" && noSphere) ? "reading"
    : mode === "topic" && open ? (place.visual || open.kind === "autopilot" ? "task" : "task off") : undefined;
  const next = TOPICS[TOPICS.indexOf(topic) + 1];

  useEffect(() => {
    let gone = false;
    import("../render/ThreeSphere")
      .then(({ ThreeSphere }) => {
        if (gone) return;
        sphere.current = new ThreeSphere(host.current!, setLost);
        setReady(true);
      })
      .catch(() => setNoWebgl(true));
    return () => {
      gone = true;
      sphere.current?.dispose();
    };
  }, []);

  // The arrow moves only when the path changes.
  useEffect(() => {
    sphere.current?.show(scene.path, { trail: scene.trail ?? false });
  }, [ready, scene.path]);

  useEffect(() => {
    sphere.current?.setDescription(t(lang, "sphere"));
  }, [ready, lang]);

  useEffect(() => {
    try {
      localStorage.setItem("qubit-lab:solved", JSON.stringify(solved));
    } catch { /* storage can be blocked */ }
  }, [solved]);

  useEffect(() => {
    try {
      localStorage.setItem("qubit-lab:puzzles", JSON.stringify(first));
      localStorage.setItem("qubit-lab:screen", String(screen));
    } catch { /* storage can be blocked */ }
  }, [first, screen]);

  // A link opened while the app is already on screen. The fragment is then removed,
  // so that a reload does not drag the player back to it.
  useEffect(() => {
    const follow = () => {
      const target = parseTaskLink(location.hash);
      if (target) {
        setChallenged(target.id);
        setVisit((n) => n + 1);
        setTopicId(target.topic);
        // Keep the reader's lesson step and sphere choice.
        setPlaces((all) => ({ ...all, [target.topic]: { ...placeFor(target), ...all[target.topic], part: target.part, task: target.task } }));
        setMode("topic");
      }
      if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t(lang, "title");
    try {
      localStorage.setItem("qubit-lab:lang", lang);
    } catch { /* storage can be blocked */ }
  }, [lang]);

  return (
    <>
      <header>
        <div>
          <h1>{t(lang, "title")}</h1>
          <p>{t(lang, "tagline")}</p>
        </div>
        <div class="row header-actions">
          <button aria-pressed={mode === "puzzles"} onClick={() => setMode("puzzles")}>{t(lang, "puzzles")}</button>
          <button aria-pressed={mode === "topics" || mode === "topic"} onClick={() => setMode("topics")}>{t(lang, "topics")}</button>
          <button aria-pressed={mode === "lab"} onClick={() => setMode("lab")}>{t(lang, "freeLab")}</button>
          <button lang={lang === "en" ? "uk" : "en"} onClick={() => setLang(lang === "en" ? "uk" : "en")}>
            {t(lang, "language")}
          </button>
        </div>
      </header>

      <main class={layout}>
        <section class="stage">
          <div class={flat ? "canvas gone" : "canvas"} ref={host} />
          {mode !== "puzzles" && <p class="sphere-off">{t(lang, "sphereOff")}</p>}
          {flat ? (
            <FlatSphere lang={lang} scene={scene} />
          ) : (
            <button class="reset-view" onClick={() => sphere.current?.resetView()}>{t(lang, "resetView")}</button>
          )}
        </section>

        <aside>
          {mode === "puzzles" && (
            <Puzzles lang={lang} at={screen} setAt={setScreen} first={first} setFirst={setFirst}
              setHidden={setHidden} show={setScene} toTopics={() => setMode("topics")} />
          )}
          {mode === "topics" && <Topics lang={lang} solved={solved} open={(id) => { setTopicId(id); setMode("topic"); }} />}
          {mode === "topic" && (
            <TopicPage
              key={topicId} challenged={challenged} lang={lang} topic={topic} place={place} show={setScene} back={() => setMode("topics")}
              setPlace={(next) => setPlaces({ ...places, [topicId]: next })}
              solved={solved} visit={visit} peeked={peeked} game={game} setGame={setGame} pilot={pilot} setPilot={setPilot}
              onSolved={(id) => {
                if (challenged === id) setChallenged(null);
                if (!solved.includes(id)) setSolved([...solved, id]);
              }}
              onPeek={(id) => peeked.includes(id) || setPeeked([...peeked, id])}
              nextTopic={next && { title: next.title, open: () => setTopicId(next.id) }}
            />
          )}
          {mode === "lab" && <Lab lang={lang} show={setScene} />}
        </aside>
      </main>
    </>
  );
}
