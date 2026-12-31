// Where the player is. Kept in the browser only; anything malformed is thrown away.
import { MISSIONS } from "./missions";

export type Progress = {
  mission: number;
  step: number;
  /** Misses per step, which pick the next case so a seen answer cannot be replayed. */
  misses: Record<string, number>;
  done: string[];
  /** A missed two-way question: return to the experiment before it, even after a reload. */
  back?: true;
};

export const fresh = (): Progress => ({ mission: 0, step: 0, misses: {}, done: [] });

export const stepKey = (mission: number, step: number) => `${MISSIONS[mission]!.id}/${MISSIONS[mission]!.steps[step]!.id}`;

export function parseProgress(text: string | null): Progress {
  try {
    const p = JSON.parse(text ?? "") as Progress;
    const whole = (n: unknown) => Number.isInteger(n) && (n as number) >= 0;
    if (!whole(p.mission) || !whole(p.step) || !MISSIONS[p.mission]?.steps[p.step]) return fresh();
    const misses = Object.fromEntries(Object.entries(p.misses ?? {}).filter(([, n]) => whole(n)));
    const done = MISSIONS.map((m) => m.id).filter((id) => Array.isArray(p.done) && p.done.includes(id));
    const back = p.back === true && p.step > 0;
    return { mission: p.mission, step: p.step, misses, done, ...(back && { back }) };
  } catch {
    return fresh();
  }
}
