import { GATES } from "./gates";
import { MEASUREMENT } from "./measurement";
import { PHASE } from "./phase";
import { SPY } from "./spy";
import type { Topic } from "./task";

export const TOPICS: readonly Topic[] = [MEASUREMENT, GATES, PHASE, SPY];

export const tasksOf = (topic: Topic) => [...topic.practice, topic.challenge];

/** Solved task ids from storage; anything unexpected is dropped. */
export function parseSolved(text: string | null): string[] {
  try {
    const saved: unknown = JSON.parse(text ?? "");
    const known = TOPICS.flatMap(tasksOf).map((task) => task.id);
    return Array.isArray(saved) ? known.filter((id) => saved.includes(id)) : [];
  } catch {
    return [];
  }
}
