// Two-qubit simulator, same rules as qubit.ts. Order as in Qiskit: a label is |q1 q0>, index = 2*q1 + q0.

import { apply, type Complex, type Gate, type Rng } from "./qubit";

export type Pair = readonly [Complex, Complex, Complex, Complex];
export type Qubit = 0 | 1;
export type Op = (Gate & { q: Qubit }) | { name: "cx"; control: Qubit; target: Qubit };

/** How many shots gave each result; a key reads "q1q0". */
export type Counts = Record<"00" | "01" | "10" | "11", number>;

export const ZERO_PAIR: Pair = [[1, 0], [0, 0], [0, 0], [0, 0]];

export function applyOp(pair: Pair, op: Op): Pair {
  const next: [Complex, Complex, Complex, Complex] = [...pair];
  if (op.name === "cx") {
    if (op.control === op.target) throw new Error("cx needs two different qubits");
    const control = 1 << op.control, target = 1 << op.target;
    for (let i = 0; i < 4; i++)
      if (i & control && !(i & target)) {
        next[i] = pair[i | target]!;
        next[i | target] = pair[i]!;
      }
    return next;
  }
  // A one-qubit gate is linear, so it acts on each two amplitudes that differ only in qubit q.
  const bit = 1 << op.q;
  for (let i = 0; i < 4; i++)
    if (!(i & bit)) [next[i], next[i | bit]] = apply([pair[i]!, pair[i | bit]!], op);
  return next;
}

export const runPair = (ops: readonly Op[], start: Pair = ZERO_PAIR): Pair => ops.reduce(applyOp, start);

/** Chances of 00, 01, 10, 11, in index order. */
export function chances(pair: Pair): [number, number, number, number] {
  const chance = ([re, im]: Complex) => Math.min(1, re * re + im * im);
  return [chance(pair[0]), chance(pair[1]), chance(pair[2]), chance(pair[3])];
}

/** One shot on qubit `q` alone: the result and the pair left behind. */
export function measureQubit(pair: Pair, q: Qubit, rng: Rng): { result: 0 | 1; after: Pair } {
  const odds = chances(pair);
  const zero = odds.reduce((sum, p, i) => (i & (1 << q) ? sum : sum + p), 0);
  // The margins keep a result that only rounding allows from happening.
  const result = zero > 1 - 1e-12 ? 0 : zero < 1e-12 ? 1 : rng() < zero ? 0 : 1;
  const size = Math.sqrt(result === 0 ? zero : 1 - zero);
  const keep = ([re, im]: Complex, i: number): Complex => (((i >> q) & 1) === result ? [re / size, im / size] : [0, 0]);
  return { result, after: [keep(pair[0], 0), keep(pair[1], 1), keep(pair[2], 2), keep(pair[3], 3)] };
}

/** Measures both qubits in `shots` fresh preparations. */
export function sample(pair: Pair, shots: number, rng: Rng): Counts {
  const odds = chances(pair);
  // Rounding can leave the sum just under 1; the rest goes to the last possible result.
  let last = 3;
  while (last > 0 && odds[last] === 0) last--;
  const hits = [0, 0, 0, 0];
  for (let shot = 0; shot < shots; shot++) {
    let left = rng(), i = 0;
    while (i < last && left >= odds[i]!) left -= odds[i++]!;
    hits[i]!++;
  }
  return { "00": hits[0]!, "01": hits[1]!, "10": hits[2]!, "11": hits[3]! };
}

/** Equal up to a global phase, which no measurement can see. For two or four amplitudes. */
export function sameState(a: readonly Complex[], b: readonly Complex[]): boolean {
  if (a.length !== b.length) return false;
  // <a|b>, whose direction is the phase between the two if they are the same state.
  let re = 0, im = 0;
  a.forEach(([x, y], i) => {
    const [u, v] = b[i]!;
    re += x * u + y * v;
    im += x * v - y * u;
  });
  const size = Math.hypot(re, im);
  if (size < 1e-9) return false;
  const c = re / size, s = im / size;
  return a.every(([x, y], i) => Math.hypot(x * c - y * s - b[i]![0], x * s + y * c - b[i]![1]) < 1e-9);
}
