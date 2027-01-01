// The "Catch the spy" game. Pure: no DOM, no texts, randomness is passed in.
// Every measurement is made by the one-qubit simulator.
import { apply, measure, ONE, ZERO, type Rng, type State } from "../sim/qubit";

/** The two questions: "0 or 1?" and "+ or −?" (H first, then measure). */
export type Basis = "01" | "pm";
export type Bit = 0 | 1;

export type Qubit = { aliceBit: Bit; aliceBasis: Basis; bobBasis: Basis; bobBit: Bit };

const H = { name: "h" } as const;

/** |0⟩ or |1⟩ in the first basis, |+⟩ or |−⟩ in the second. */
export const encode = (bit: Bit, basis: Basis): State => {
  const state = bit === 0 ? ZERO : ONE;
  return basis === "pm" ? apply(state, H) : state;
};

/** Asks one question. `after` is the qubit that is left, which is what a spy passes on. */
export function read(state: State, basis: Basis, rng: Rng): { bit: Bit; after: State } {
  const turned = basis === "pm" ? apply(state, H) : state;
  const { result, after } = measure(turned, rng);
  return { bit: result, after: basis === "pm" ? apply(after, H) : after };
}

const coin = (rng: Rng): Bit => (rng() < 0.5 ? 0 : 1);
const pick = (rng: Rng): Basis => (rng() < 0.5 ? "01" : "pm");

export function sendQubit(eve: boolean, rng: Rng): Qubit {
  const aliceBit = coin(rng), aliceBasis = pick(rng), bobBasis = pick(rng);
  let state = encode(aliceBit, aliceBasis);
  if (eve) state = read(state, pick(rng), rng).after;
  return { aliceBit, aliceBasis, bobBasis, bobBit: read(state, bobBasis, rng).bit };
}

export const strip = (count: number, eve: boolean, rng: Rng) => Array.from({ length: count }, () => sendQubit(eve, rng));

/** Positions where both asked the same question. */
export const kept = (qubits: readonly Qubit[]) =>
  qubits.flatMap((q, i) => (q.aliceBasis === q.bobBasis ? [i] : []));

export const differs = (q: Qubit) => q.aliceBit !== q.bobBit;

export const NIGHTS = 3;
export const QUBITS = 48;
/** The player's target: a spy's chance to slip past must be under this. */
export const MAX_SLIP = 0.05;
/** The fewest checked bits that meet it: (3/4)^11 is about 4%. */
export const MIN_CHECKED = 11;
export const RANDOM_CHECKS = 6;
export const MIN_KEY = 8;
// One more than needed, so that two presses of "Check 6 at random" still leave a whole key.
export const MIN_KEPT = MIN_CHECKED + 1 + MIN_KEY;

/** Chance that a spy who measures every qubit leaves `checked` compared bits all equal. */
export const slipChance = (checked: number) => 0.75 ** checked;

/** A night with too few matching positions to check and still have a key is drawn again. */
export function dealNight(eve: boolean, rng: Rng): Qubit[] {
  let qubits = strip(QUBITS, eve, rng);
  while (kept(qubits).length < MIN_KEPT) qubits = strip(QUBITS, eve, rng);
  return qubits;
}

/** Which nights have a spy: at least one does and at least one does not. */
export function drawSpies(rng: Rng): boolean[] {
  let spies: boolean[];
  do spies = Array.from({ length: NIGHTS }, () => rng() < 0.5);
  while (spies.every(Boolean) || !spies.some(Boolean));
  return spies;
}

export type Call = "spy" | "clean";
export type Verdict = "caught" | "no-evidence" | "ignored-evidence" | "too-early" | "spent-key" | "clean" | "clean-but-spied";

export const passes = (verdict: Verdict) => verdict === "caught" || verdict === "clean" || verdict === "clean-but-spied";

/** Judged by the bits on screen; the truth only changes what a passed "clean" night reveals. */
export function judgeCall(qubits: readonly Qubit[], checked: readonly number[], call: Call, eve: boolean): Verdict {
  const seen = checked.some((i) => differs(qubits[i]!));
  if (call === "spy") return seen ? "caught" : "no-evidence";
  if (seen) return "ignored-evidence";
  if (checked.length < MIN_CHECKED) return "too-early";
  if (kept(qubits).length - checked.length < MIN_KEY) return "spent-key";
  return eve ? "clean-but-spied" : "clean";
}

export type Game = {
  spies: readonly boolean[];
  night: number;
  qubits: readonly Qubit[];
  compared: boolean;
  checked: readonly number[];
  verdict: Verdict | null;
};

export function newGame(rng: Rng): Game {
  const spies = drawSpies(rng);
  return { spies, night: 0, qubits: dealNight(spies[0]!, rng), compared: false, checked: [], verdict: null };
}

export const compareBases = (game: Game): Game => ({ ...game, compared: true });

/** Shows one kept bit to both; it leaves the key. Anything else changes nothing. */
export function checkBit(game: Game, i: number): Game {
  const allowed = game.compared && !game.verdict && !game.checked.includes(i) && kept(game.qubits).includes(i);
  return allowed ? { ...game, checked: [...game.checked, i] } : game;
}

/** Checks up to `count` unchecked kept bits, picked at random. */
export function checkRandom(game: Game, count: number, rng: Rng): Game {
  const left = kept(game.qubits).filter((i) => !game.checked.includes(i));
  let next = game;
  for (let n = 0; n < count && left.length; n++) next = checkBit(next, left.splice(Math.floor(rng() * left.length), 1)[0]!);
  return next;
}

export function decide(game: Game, call: Call): Game {
  if (!game.compared || game.verdict) return game;
  return { ...game, verdict: judgeCall(game.qubits, game.checked, call, game.spies[game.night]!) };
}

export const won = (game: Game) => game.night === NIGHTS - 1 && game.verdict !== null && passes(game.verdict);

/** After a pass, the next night; after a failure or a win, three new nights. */
export function proceed(game: Game, rng: Rng): Game {
  if (!game.verdict) return game;
  if (!passes(game.verdict) || won(game)) return newGame(rng);
  const night = game.night + 1;
  return { ...game, night, qubits: dealNight(game.spies[night]!, rng), compared: false, checked: [], verdict: null };
}
