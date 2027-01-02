// The hidden boxes of "First algorithms" and Grover's mirror, all made of ordinary gates.
import type { Op, Qubit } from "../sim/pair";
import { parse } from "./parse";

export const h = (q: Qubit): Op => ({ name: "h", q });
export const x = (q: Qubit): Op => ({ name: "x", q });
export const cx = (control: Qubit, target: Qubit): Op => ({ name: "cx", control, target });

/** Flips the sign of the bar 11. */
const MARK_11: readonly Op[] = [h(1), cx(0, 1), h(1)];

export const BOXES: Record<"deutsch" | "card", readonly (readonly Op[])[]> = {
  // f = 0, f = 1, f(x) = x, f(x) = not x. Qubit 0 is the input, qubit 1 the helper.
  deutsch: [[], [x(1)], [cx(0, 1)], [cx(0, 1), x(1)]],
  // The marked card is 00, 01, 10, 11: move it to 11, mark it, move it back.
  card: [[x(0), x(1)], [x(1)], [x(0)], []].map((move) => [...move, ...MARK_11, ...move]),
};

/** Reflects every bar about the average height, then flips the sign of all of them. */
export const MIRROR: readonly Op[] = [h(0), h(1), x(0), x(1), ...MARK_11, x(0), x(1), h(0), h(1)];

/** The gates behind a lesson button: a Qiskit line, "box" or "mirror". */
export function opsOf(line: string, box: readonly Op[] = []): readonly Op[] {
  if (line === "box") return box;
  if (line === "mirror") return MIRROR;
  const parsed = parse(line, 2);
  return parsed.ok ? parsed.ops : [];
}
