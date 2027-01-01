// Each multiple-choice key of "Catch the spy", worked out again by going through every case in the simulator.
import { describe, expect, it } from "vitest";
import { apply, probabilityOfZero, type State } from "../sim/qubit";
import { encode, slipChance, type Basis, type Bit } from "./bb84";
import { SPY } from "./spy";

const BITS: Bit[] = [0, 1];
const BASES: Basis[] = ["01", "pm"];

/** The outcomes of asking one question, with their chances and the qubit left behind. */
const ask = (state: State, basis: Basis) => BITS.map((bit) => {
  const zero = probabilityOfZero(basis === "pm" ? apply(state, { name: "h" }) : state);
  return { bit, p: bit === 0 ? zero : 1 - zero, after: encode(bit, basis) };
});
/** Averages over Alice's bit and basis; `value` sees them both. */
const average = (value: (bit: Bit, basis: Basis) => number) =>
  BITS.reduce<number>((sum, bit) => sum + BASES.reduce((s, basis) => s + value(bit, basis), 0), 0) / 4;

const key = (id: string) => {
  const task = SPY.practice.find((t) => t.id === id)!;
  if (task.kind !== "choice") throw new Error("not a choice");
  return task.options[task.correct]!.en;
};

/** Eve measures in a random basis what she received; Bob asks Alice's question. */
const bobRight = average((bit, basis) =>
  BASES.reduce((sum, eveBasis) => sum + ask(encode(bit, basis), eveBasis)
    .reduce((s, eve) => s + (eve.p * ask(eve.after, basis)[bit]!.p) / 2, 0), 0));

describe("spy task keys", () => {
  it("key length: the share of positions with the same basis", () => {
    const pairs = BASES.flatMap((a) => BASES.map((b) => a === b));
    const kept = (1_000_000 * pairs.filter(Boolean).length) / pairs.length;
    expect(key("key-length")).toBe(`About ${kept.toLocaleString("en")} bits`);
  });

  it("guessing one bit and twenty", () => {
    // Knowing only the basis, the best guess is the likelier bit.
    const best = Math.max(...BITS.map((guess) => average((bit) => (bit === guess ? 1 : 0))));
    expect(key("guess-bit")).toBe(`${100 * best}%`);
    expect(best ** 20).toBe(1 / 2 ** 20);
    expect(key("guess-key")).toBe("(1/2)^20");
  });

  it("kept bits that still match, and twenty in a row", () => {
    expect(bobRight).toBeCloseTo(0.75, 9);
    expect(key("no-error")).toBe(`${Math.round(100 * bobRight)}%`);
    expect(slipChance(20)).toBeCloseTo(bobRight ** 20, 12);
    expect(key("unnoticed")).toBe(`About ${(100 * bobRight ** 20).toFixed(1)}%`);
  });

  it("cloning: only the right option teaches Eve everything and leaves no trace", () => {
    /** Chance to know the bit after asking in `basis`, and guessing the outcome she saw. */
    const learns = (bit: Bit, basis: Basis, eveBasis: Basis) => ask(encode(bit, basis), eveBasis)[bit]!.p;
    const random = average((bit, basis) => BASES.reduce((s, e) => s + learns(bit, basis, e) / 2, 0));
    const announced = average((bit, basis) => learns(bit, basis, basis));
    // In the order of the options: [chance to learn a bit, chance that Bob sees an error].
    const strategies = [
      [random, 1 - bobRight],
      [announced, 0],
      [random, 0],
      [average(() => 0.5), 0],
    ];
    const perfect = strategies.flatMap(([learn, error], i) => (learn! > 1 - 1e-9 && error! < 1e-9 ? [i] : []));
    const task = SPY.practice.find((t) => t.id === "clone")!;
    expect(perfect).toEqual([task.kind === "choice" ? task.correct : -1]);
  });
});
