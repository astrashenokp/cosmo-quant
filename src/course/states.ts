// The named states on the sphere besides |0⟩ and |1⟩.
import type { State } from "../sim/qubit";

const r = Math.SQRT1_2;
export const PLUS: State = [[r, 0], [r, 0]];
export const MINUS: State = [[r, 0], [-r, 0]];
export const PLUS_I: State = [[r, 0], [0, r]];
export const MINUS_I: State = [[r, 0], [0, -r]];
