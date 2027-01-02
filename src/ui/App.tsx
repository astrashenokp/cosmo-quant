import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import { TOPICS, parseSolved } from "../course";
import { newPilot } from "../course/autopilot";
import { newGame } from "../course/bb84";
import { parseTaskLink, type Target } from "../course/share";
import { usesSphere, type Topic } from "../course/task";
import type { ThreeSphere } from "../render/ThreeSphere";
import { FlatSphere } from "./FlatSphere";
import { Lab } from "./Lab";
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

const placeFor = (target: Target): Place => ({ part: target.part, lesson: 0, task: target.task, visual: false });

export function App() {
  const [linked] = useState(() => parseTaskLink(location.hash));
  const [challenged, setChallenged] = useState(linked?.id ?? null);
  const [visit, setVisit] = useState(0);
  const [game, setGame] = useState(() => newGame(Math.random));
  const [pilot, setPilot] = useState(newPilot);
  const [peeked, setPeeked] = useState<string[]>(() => savedIds("qubit-lab:peeked"));
  const [solved, setSolved] = useState<string[]>(() => savedIds("qubit-lab:solved"));
  // Held here so that visiting the free lab does not lose the reader's place.
  const [topicId, setTopicId] = useState<Topic["id"]>(linked?.topic ?? "measurement");
  const [places, setPlaces] = useState<Partial<Record<Topic["id"], Place>>>(linked ? { [linked.topic]: placeFor(linked) } : {});
  const topic = TOPICS.find((item) => item.id === topicId)!;
  const place = places[topicId] ?? { part: "learn", lesson: 0, task: 0, visual: false };
  const [lang, setLang] = useState<Lang>(savedLang);
  const [mode, setMode] = useState<"topics" | "topic" | "lab">(linked ? "topic" : "topics");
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
  const noSphere = open ? !usesSphere(open) : !!topic.lesson[place.lesson]!.strip;
  const layout = mode === "topics" || (mode === "topic" && noSphere) ? "reading"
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
      localStorage.setItem("qubit-lab:peeked", JSON.stringify(peeked));
    } catch { /* storage can be blocked */ }
  }, [solved, peeked]);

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
          <button aria-pressed={mode !== "lab"} onClick={() => setMode("topics")}>{t(lang, "topics")}</button>
          <button aria-pressed={mode === "lab"} onClick={() => setMode("lab")}>{t(lang, "freeLab")}</button>
          <button lang={lang === "en" ? "uk" : "en"} onClick={() => setLang(lang === "en" ? "uk" : "en")}>
            {t(lang, "language")}
          </button>
        </div>
      </header>

      <main class={layout}>
        <section class="stage">
          <div class={flat ? "canvas gone" : "canvas"} ref={host} />
          <p class="sphere-off">{t(lang, "sphereOff")}</p>
          {flat ? (
            <FlatSphere lang={lang} scene={scene} />
          ) : (
            <button class="reset-view" onClick={() => sphere.current?.resetView()}>{t(lang, "resetView")}</button>
          )}
        </section>

        <aside>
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
