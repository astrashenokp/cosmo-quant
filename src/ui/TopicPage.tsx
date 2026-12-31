import { useEffect, useRef } from "preact/hooks";
import { SOURCE, type Topic } from "../course/task";
import { Playground } from "./Playground";
import type { Scene } from "./scene";
import { t, type Lang } from "./strings";
import { TaskCard } from "./TaskCard";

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
};

const PARTS = ["learn", "practice", "challenge"] as const;

export function TopicPage({ lang, topic, place, setPlace, solved, onSolved, show, back }: Props) {
  const { part, lesson, task, visual } = place;
  const go = (change: Partial<Place>) => setPlace({ ...place, ...change });
  const { lesson: LESSON, practice: PRACTICE, challenge: CHALLENGE } = topic;
  const step = LESSON[lesson]!;
  const current = part === "challenge" ? CHALLENGE : PRACTICE[task]!;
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
          <Playground key={lesson} lang={lang} step={step} show={show} />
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
          <label class="switch">
            <input type="checkbox" checked={visual} onChange={(e) => {
              go({ visual: e.currentTarget.checked });
              // On a phone the sphere takes the top: keep the question below it.
              requestAnimationFrame(() => heading.current?.scrollIntoView({ block: "start" }));
            }} />
            {t(lang, "showSphere")}
          </label>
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
          {/* The key gives every task a fresh answer box. */}
          <TaskCard key={current.id} lang={lang} task={current} visual={visual} show={show} onSolved={() => onSolved(current.id)} />
          {part === "practice" && solved.includes(current.id) && (
            <button class="primary" onClick={() => (task + 1 < PRACTICE.length ? go({ task: task + 1 }) : go({ part: "challenge" }))}>
              {t(lang, task + 1 < PRACTICE.length ? "nextTask" : "toChallenge")} →
            </button>
          )}
          <p class="help source">
            {t(lang, "adapted", { from: current.from })} <a href={SOURCE.url} target="_blank" rel="noreferrer">{SOURCE.book}</a>,{" "}
            <a href={SOURCE.licenceUrl} target="_blank" rel="noreferrer">{SOURCE.licence}</a>.
          </p>
        </section>
      )}
    </>
  );
}
