import { useEffect, useRef } from "preact/hooks";
import type { Pilot } from "../course/autopilot";
import type { Game } from "../course/bb84";
import { usesSphere, type Topic } from "../course/task";
import { Autopilot } from "./Autopilot";
import { PairPlayground } from "./PairPlayground";
import { PairWriteCard } from "./PairWriteCard";
import { Playground } from "./Playground";
import { Share } from "./Share";
import { SpyGame } from "./SpyGame";
import { LessonStrip } from "./Strip";
import type { Scene } from "./scene";
import { t, type Lang } from "./strings";
import { TaskCard } from "./TaskCard";
import { WriteCard } from "./WriteCard";

export type Place = { part: "learn" | "practice" | "challenge"; lesson: number; task: number; visual: boolean };

type Props = {
  lang: Lang;
  topic: Topic;
  place: Place;
  setPlace: (place: Place) => void;
  solved: string[];
  onSolved: (id: string) => void;
  show: (scene: Scene) => void;
  back: () => void;
  /** The task a friend's link pointed at. */
  challenged: string | null;
  /** Changes with every followed link, so the task starts clean. */
  visit: number;
  peeked: string[];
  onPeek: (id: string) => void;
  game: Game;
  setGame: (game: Game) => void;
  pilot: Pilot;
  setPilot: (pilot: Pilot) => void;
  nextTopic?: { title: Topic["title"]; open: () => void };
};

const PARTS = ["learn", "practice", "challenge"] as const;

export function TopicPage({ lang, topic, place, setPlace, solved, onSolved, show, back, challenged, visit, peeked, onPeek, game, setGame, pilot, setPilot, nextTopic }: Props) {
  const { part, lesson, task, visual } = place;
  const go = (change: Partial<Place>) => setPlace({ ...place, ...change });
  const { lesson: LESSON, practice: PRACTICE, challenge: CHALLENGE } = topic;
  const step = LESSON[lesson]!;
  const current = part === "challenge" ? CHALLENGE : PRACTICE[task]!;
  const source = current.source ?? topic.source;
  const heading = useRef<HTMLHeadingElement>(null);

  // A new page starts at its heading, for the eyes and for the keyboard.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }, [part, lesson, task]);

  return (
    <>
      <button class="link" onClick={back}>← {t(lang, "topics")}</button>
      <h2>{t(lang, topic.title)}</h2>
      <p class="story">{t(lang, topic.story)}</p>
      {topic.note && <p class="help">{topic.note[lang]}</p>}
      <nav class="row">
        {PARTS.map((p) => (
          <button key={p} class="tab" aria-current={p === part ? "page" : undefined} onClick={() => go({ part: p })}>
            {t(lang, p)}
          </button>
        ))}
      </nav>

      {part === "learn" ? (
        <section>
          <p class="help">{t(lang, "lessonStep", { n: lesson + 1, total: LESSON.length })}</p>
          <h3 ref={heading} tabIndex={-1}>{step.title[lang]}</h3>
          <p>{step.body[lang]}</p>
          {step.strip ? (
            <LessonStrip key={lesson} lang={lang} mode={step.strip} />
          ) : step.pair ? (
            <PairPlayground key={lesson} lang={lang} step={step} />
          ) : (
            <Playground key={lesson} lang={lang} step={step} show={show} />
          )}
          <div class="row spread">
            <button disabled={lesson === 0} onClick={() => go({ lesson: lesson - 1 })}>← {t(lang, "previous")}</button>
            {lesson + 1 < LESSON.length ? (
              <button class="primary" onClick={() => go({ lesson: lesson + 1 })}>{t(lang, "next")} →</button>
            ) : (
              <button class="primary" onClick={() => go({ part: "practice" })}>{t(lang, "toTasks")} →</button>
            )}
          </div>
        </section>
      ) : (
        <section>
          <h3 ref={heading} tabIndex={-1}>
            {part === "challenge" ? t(lang, "challenge") : t(lang, "taskN", { n: task + 1 })}
          </h3>
          {/* The Autopilot flies on the sphere, so there it is always on. */}
          {usesSphere(current) && current.kind !== "autopilot" && (
            <label class="switch">
              <input type="checkbox" checked={visual} onChange={(e) => {
                go({ visual: e.currentTarget.checked });
                // On a phone the sphere takes the top: keep the question below it.
                requestAnimationFrame(() => heading.current?.scrollIntoView({ block: "start" }));
              }} />
              {t(lang, "showSphere")}
            </label>
          )}
          {part === "practice" && (
            <div class="row">
              {PRACTICE.map((item, i) => (
                <button key={item.id} class="tab" aria-current={i === task ? "step" : undefined}
                  aria-label={`${t(lang, "taskN", { n: i + 1 })}${solved.includes(item.id) ? `, ${t(lang, "completed")}` : ""}`}
                  onClick={() => go({ task: i })}>
                  {i + 1}{solved.includes(item.id) && " ✓"}
                </button>
              ))}
            </div>
          )}
          {challenged === current.id && <p class="note">{t(lang, "challenged")}</p>}
          {/* The key gives every task a fresh answer box. */}
          {current.kind === "autopilot" ? (
            <Autopilot key={`${current.id}-${visit}`} lang={lang} task={current} pilot={pilot} setPilot={setPilot} show={show} onSolved={() => onSolved(current.id)} />
          ) : current.kind === "spy-game" ? (
            <SpyGame key={`${current.id}-${visit}`} lang={lang} task={current} game={game} setGame={setGame} onSolved={() => onSolved(current.id)} />
          ) : current.kind === "write-pair" ? (
            <PairWriteCard key={`${current.id}-${visit}`} lang={lang} task={current}
              onSolved={() => onSolved(current.id)} peeked={peeked.includes(current.id)} onPeek={() => onPeek(current.id)} done={solved.includes(current.id)} />
          ) : current.kind === "write" ? (
            <WriteCard key={`${current.id}-${visit}`} lang={lang} task={current} visual={visual} show={show}
              onSolved={() => onSolved(current.id)} peeked={peeked.includes(current.id)} onPeek={() => onPeek(current.id)} done={solved.includes(current.id)} />
          ) : (
            <TaskCard key={`${current.id}-${visit}`} lang={lang} task={current} visual={visual} show={show}
              onSolved={() => onSolved(current.id)} peeked={peeked.includes(current.id)} onPeek={() => onPeek(current.id)} done={solved.includes(current.id)} />
          )}
          {part === "practice" && (solved.includes(current.id) || peeked.includes(current.id)) && (
            <button class="primary" onClick={() => (task + 1 < PRACTICE.length ? go({ task: task + 1 }) : go({ part: "challenge" }))}>
              {t(lang, task + 1 < PRACTICE.length ? "nextTask" : "toChallenge")} →
            </button>
          )}
          {part === "challenge" && nextTopic && (solved.includes(current.id) || peeked.includes(current.id)) && (
            <button class="primary" onClick={nextTopic.open}>{t(lang, "nextTopic", { name: t(lang, nextTopic.title) })} →</button>
          )}
          <Share key={`share-${current.id}`} lang={lang} id={current.id} />
          <p class="help source">
            {/* The Autopilot and our own topics credit no book. */}
            {source && current.kind !== "autopilot" && (
              <>
                {current.kind === "spy-game" ? t(lang, "basedOn") : t(lang, "adapted", { from: current.from })} <a href={source.url} target="_blank" rel="noreferrer">{source.book}</a> ({source.author}),{" "}
                <a href={source.licenceUrl} target="_blank" rel="noreferrer">{source.licence}</a>.{" "}
              </>
            )}
            <a href="./third-party-licenses.txt" target="_blank" rel="noreferrer">{t(lang, "licences")}</a>
          </p>
        </section>
      )}
    </>
  );
}
