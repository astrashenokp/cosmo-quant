// Mission content as typed data. Correct answers are never written here: engine.ts computes them.
import type { Gate } from "../sim/qubit";

/** A prepared state: tilt from |0> and azimuth, in degrees. */
export type Prep = readonly [theta: number, phi: number];

export type CountCase = { start: Prep; gates: readonly Gate[] };
export type PointCase = { start: Prep; gate: Gate };

export type Step =
  | { kind: "count"; id: string; formulaHints?: boolean; cases: readonly CountCase[] }
  | { kind: "tilt"; id: string; cases: readonly { zeros: number }[] }
  | { kind: "point"; id: string; cases: readonly PointCase[] }
  | { kind: "choice"; id: string; correct: "same" | "different"; cases: readonly { start: Prep }[] };

export type Mission = { id: string; steps: readonly Step[] };

const x: Gate = { name: "x" };
const h: Gate = { name: "h" };
const phase = (angle: number): Gate => ({ name: "p", angle });

// A miss moves on to the next case, so an answer seen once cannot simply be repeated.
export const MISSIONS: readonly Mission[] = [
  {
    id: "height",
    steps: [
      {
        kind: "count", id: "height", formulaHints: true,
        cases: [{ start: [60, 0], gates: [] }, { start: [135, 0], gates: [] }, { start: [45, 0], gates: [] }],
      },
      { kind: "tilt", id: "tilt", cases: [{ zeros: 25 }, { zeros: 75 }] },
    ],
  },
  {
    id: "gates",
    steps: [
      {
        kind: "point", id: "x",
        cases: [{ start: [60, 0], gate: x }, { start: [30, 0], gate: x }, { start: [60, 180], gate: x }],
      },
      {
        kind: "point", id: "h",
        cases: [{ start: [0, 0], gate: h }, { start: [180, 0], gate: h }, { start: [90, 180], gate: h }],
      },
      {
        // Off the x-z plane: here "flip it upside down" gives the wrong answer.
        kind: "point", id: "x-side",
        cases: [{ start: [60, 90], gate: x }, { start: [60, 270], gate: x }, { start: [60, 45], gate: x }],
      },
    ],
  },
  {
    id: "phase",
    steps: [
      {
        kind: "point", id: "turn",
        cases: [{ start: [90, 0], gate: phase(180) }, { start: [90, 90], gate: phase(180) }, { start: [90, 0], gate: phase(90) }],
      },
      { kind: "count", id: "blind-spot", cases: [{ start: [90, 180], gates: [] }, { start: [60, 180], gates: [] }] },
      {
        kind: "count", id: "reveal",
        cases: [{ start: [90, 180], gates: [h] }, { start: [90, 0], gates: [h] }, { start: [90, 90], gates: [h] }],
      },
      { kind: "choice", id: "same", correct: "different", cases: [{ start: [90, 0] }] },
    ],
  },
];
