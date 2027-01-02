import { ALGORITHMS } from "./algorithms";
import { ENTANGLE } from "./entangle";
import { GATES } from "./gates";
import { MEASUREMENT } from "./measurement";
import { PHASE } from "./phase";
import { QUBIT } from "./qubit";
import { SPY } from "./spy";
import type { Topic } from "./task";
import { TWO } from "./two";
import { WRITE } from "./write";

export const TOPICS: readonly Topic[] = [QUBIT, MEASUREMENT, GATES, PHASE, SPY, WRITE, TWO, ENTANGLE, ALGORITHMS];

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
