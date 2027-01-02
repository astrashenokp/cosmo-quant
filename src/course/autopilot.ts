// The challenge "Autopilot": build a program of H and S first, then let the qubit fly it. Pure rules, no UI.
import { ONE, ZERO, apply, bloch, measure, path, probabilityOfZero, type Rng, type State, type Vec3 } from "../sim/qubit";
import { MINUS, MINUS_I, PLUS, PLUS_I } from "./states";

export type AutoGate = "h" | "s";
export const MAX_GATES = 4;

/** The possible starts of each flight. The k-th start has to end on |k⟩; two starts make the sorter. */
export const FLIGHTS: readonly (readonly State[])[] = [[MINUS_I], [MINUS], [ONE], [PLUS_I, MINUS_I]];

export type Outcome = "landed" | "far-end" | "equator" | "reversed";
/** The six states H and S can reach from the starts. */
export const KET_NAMES = ["|0⟩", "|1⟩", "|+⟩", "|−⟩", "|+i⟩", "|−i⟩"] as const;
export type Ket = (typeof KET_NAMES)[number];

export type Launch = {
  outcome: Outcome;
  /** Was the prediction right? It is about the other start, see `probeOf`. */
  predicted: boolean;
  /** Sorter only: which start the unknown qubit had, and what its one measurement gave. */
  mystery?: { which: 0 | 1; bit: 0 | 1 };
};
/** `turn` counts the launches left behind, so that every new try asks about another start. */
export type Pilot = { flight: number; program: readonly AutoGate[]; guess: Ket | null; launch: Launch | null; turn: number };

export const newPilot = (): Pilot => ({ flight: 0, program: [], guess: null, launch: null, turn: 0 });

// A program that lands always takes the flight's own start to |0⟩, so asking about it would give
// the answer away. The prediction is about a start that is neither that one nor its opposite.
const PROBES: readonly (readonly Ket[])[] = [
  ["|0⟩", "|+⟩", "|1⟩", "|−⟩"],
  ["|0⟩", "|+i⟩", "|1⟩", "|−i⟩"],
  ["|+⟩", "|+i⟩", "|−⟩", "|−i⟩"],
  ["|+⟩", "|0⟩", "|−⟩", "|1⟩"],
];

export const probeOf = ({ flight, turn }: Pilot): Ket => PROBES[flight]![turn % PROBES[flight]!.length]!;

export const fly = (start: State, program: readonly AutoGate[]) =>
  program.reduce((state, name) => apply(state, { name }), start);

/** The points the arrow passes through. Few per gate, so a whole program fits in one trail. */
export function flightPath(start: State, program: readonly AutoGate[]): Vec3[] {
  let state = start;
  const points: Vec3[] = [bloch(start)];
  for (const name of program) {
    points.push(...path(state, { name }, 12));
    state = apply(state, { name });
  }
  return points;
}

export const KETS: Record<Ket, State> = {
  "|0⟩": ZERO, "|1⟩": ONE, "|+⟩": PLUS, "|−⟩": MINUS, "|+i⟩": PLUS_I, "|−i⟩": MINUS_I,
};

/** The name of the state, ignoring a global phase. H and S never leave these six. */
export function ketOf(state: State): Ket {
  const at = bloch(state);
  return KET_NAMES.find((name) => bloch(KETS[name]).every((v, i) => Math.abs(v - at[i]!) < 1e-6))!;
}

export function outcomeOf(flight: number, program: readonly AutoGate[]): Outcome {
  const hits = FLIGHTS[flight]!.map((start, k) => {
    const zero = probabilityOfZero(fly(start, program));
    return k === 0 ? zero : 1 - zero;
  });
  if (hits.every((p) => p > 1 - 1e-9)) return "landed";
  if (hits.every((p) => p < 1e-9)) return hits.length > 1 ? "reversed" : "far-end";
  return "equator";
}

/** A flight counts only if it lands and the prediction was right. */
export const landed = (pilot: Pilot) => pilot.launch?.outcome === "landed" && pilot.launch.predicted;
export const won = (pilot: Pilot) => landed(pilot) && pilot.flight === FLIGHTS.length - 1;

/** Back to the start, with no prediction. After a launch the question moves to another start. */
const reset = (pilot: Pilot, program: readonly AutoGate[]): Pilot =>
  ({ ...pilot, program, guess: null, launch: null, turn: pilot.turn + (pilot.launch ? 1 : 0) });

/** A counted flight is locked; otherwise any edit takes the qubit back to the start. */
const edit = (pilot: Pilot, program: readonly AutoGate[]): Pilot => (landed(pilot) ? pilot : reset(pilot, program));

/** The same program once more, after a flight that did not count. */
export const retry = (pilot: Pilot) => (pilot.launch && !landed(pilot) ? reset(pilot, pilot.program) : pilot);

export const addGate = (pilot: Pilot, gate: AutoGate) =>
  pilot.program.length < MAX_GATES ? edit(pilot, [...pilot.program, gate]) : pilot;
export const undo = (pilot: Pilot) => (pilot.program.length ? edit(pilot, pilot.program.slice(0, -1)) : pilot);
export const clear = (pilot: Pilot) => (pilot.program.length ? edit(pilot, []) : pilot);

export const predict = (pilot: Pilot, guess: Ket): Pilot =>
  pilot.launch ? pilot : { ...pilot, guess };

export function launch(pilot: Pilot, rng: Rng): Pilot {
  if (pilot.launch || !pilot.guess || !pilot.program.length) return pilot;
  const starts = FLIGHTS[pilot.flight]!;
  const result: Launch = {
    outcome: outcomeOf(pilot.flight, pilot.program),
    predicted: ketOf(fly(KETS[probeOf(pilot)], pilot.program)) === pilot.guess,
  };
  if (starts.length > 1) {
    const which = rng() < 0.5 ? 0 : 1;
    result.mystery = { which, bit: measure(fly(starts[which]!, pilot.program), rng).result };
  }
  return { ...pilot, launch: result };
}

/** The next flight after a counted one; after the last one, the first again. */
export function nextFlight(pilot: Pilot): Pilot {
  if (!landed(pilot)) return pilot;
  return won(pilot) ? newPilot() : { ...newPilot(), flight: pilot.flight + 1, turn: pilot.turn + 1 };
}
