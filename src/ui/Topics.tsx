import { TOPICS, tasksOf } from "../course";
import type { Topic } from "../course/task";
import { t, type Lang } from "./strings";

const SOON = ["topicQubit", "topicSphere", "topicPhase", "topicSpy"] as const;

export function Topics({ lang, solved, open }: { lang: Lang; solved: string[]; open: (id: Topic["id"]) => void }) {
  return (
    <>
      <h2>{t(lang, "topics")}</h2>
      {TOPICS.map((topic) => (
        <button key={topic.id} class="card" onClick={() => open(topic.id)}>
          <strong>{t(lang, topic.title)}</strong>
          <span>{t(lang, topic.about)}</span>
          <span class="help">
            {t(lang, "solvedOf", { n: tasksOf(topic).filter((task) => solved.includes(task.id)).length, total: tasksOf(topic).length })}
            {solved.includes(topic.challenge.id) && " ★"}
          </span>
        </button>
      ))}
      <ul class="soon">
        {SOON.map((key) => (
          <li key={key}>{t(lang, key)} <span class="help">{t(lang, "soon")}</span></li>
        ))}
      </ul>
    </>
  );
}
