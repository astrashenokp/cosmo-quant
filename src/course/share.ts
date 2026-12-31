// A challenge link carries only a task id: no answer, no name, nothing about the sender.
import { TOPICS, tasksOf } from "./index";
import type { Topic } from "./task";

export type Target = { topic: Topic["id"]; part: "practice" | "challenge"; task: number; id: string };

/** Anything but an exact, known `#task=<id>` is ignored. */
export function parseTaskLink(hash: string): Target | null {
  const id = /^#task=([a-z0-9-]{1,40})$/.exec(hash)?.[1];
  for (const topic of TOPICS) {
    const at = tasksOf(topic).findIndex((task) => task.id === id);
    if (at < 0) continue;
    const challenge = at === topic.practice.length;
    return { topic: topic.id, part: challenge ? "challenge" : "practice", task: challenge ? 0 : at, id: id! };
  }
  return null;
}

/** `page` is the current address; its query and fragment are dropped. */
export const taskLink = (page: string, id: string) => `${page.split(/[?#]/)[0]}#task=${id}`;
