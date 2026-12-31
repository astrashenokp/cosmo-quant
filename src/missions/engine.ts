// Judges predictions. No DOM, no rendering, no randomness.
import { apply, bloch, fromAngles, probabilityOfZero, run, type Vec3 } from "../sim/qubit";
import type { CountCase, PointCase, Prep } from "./missions";

export const prepared = ([theta, phi]: Prep) => fromAngles(theta, phi);
export const countResult = (c: CountCase) => run(c.gates, prepared(c.start));
export const pointResult = (c: PointCase) => apply(prepared(c.start), c.gate);

export const expectedZeros = (c: CountCase) => Math.round(probabilityOfZero(countResult(c)) * 100);

export type CountMistake = "amplitude" | "linear" | "no-half" | "half" | "certain" | "other";

/** `formulaHints` recognises typical slips when reading a tilted state. */
export function judgeCount(c: CountCase, guess: number, formulaHints = false) {
  const expected = expectedZeros(c);
  if (Math.abs(guess - expected) <= 5) return { ok: true as const, expected };
  let mistake: CountMistake = "other";
  if (formulaHints) {
    const theta = (c.start[0] * Math.PI) / 180;
    const near = (value: number) => Math.abs(guess - value) <= 2;
    // 50 first: several wrong formulas also give 50, and "half and half" is true advice for all.
    if (guess === 100) mistake = "certain";
    else if (guess === 50) mistake = "half";
    else if (near(100 * Math.cos(theta / 2))) mistake = "amplitude";
    else if (near(100 * (1 - c.start[0] / 180))) mistake = "linear";
    else if (near(100 * Math.cos(theta) ** 2)) mistake = "no-half";
  }
  return { ok: false as const, expected, mistake };
}

export function judgeTilt(zeros: number, theta: number) {
  return Math.abs(probabilityOfZero(fromAngles(theta, 0)) * 100 - zeros) <= 3;
}

/** Pass when the arrow tips are at most this far apart (about 15 degrees on the surface). */
export const TOLERANCE = 0.26;

const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export type PointMistake = "unmoved" | "opposite" | "mirror" | "other";

export function judgePoint(c: PointCase, guess: Vec3) {
  const start = bloch(prepared(c.start));
  const target = bloch(pointResult(c));
  const gap = distance(guess, target);
  const off = Math.round((2 * Math.asin(Math.min(1, gap / 2)) * 180) / Math.PI);
  if (gap <= TOLERANCE) return { ok: true as const, off };
  const rules: [PointMistake, Vec3][] = [
    ["unmoved", start],
    ["opposite", [-start[0], -start[1], -start[2]]],
    ["mirror", [start[0], start[1], -start[2]]],
  ];
  const mistake = rules.find(([, v]) => distance(guess, v) <= TOLERANCE)?.[0] ?? "other";
  return { ok: false as const, off, mistake };
}
