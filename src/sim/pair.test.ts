import { describe, expect, it } from "vitest";
import { ZERO_PAIR, applyOp, chances, runPair, sameState, sample, type Op, type Pair } from "./pair";
import { apply, run, type Complex, type Gate } from "./qubit";

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const h = (q: 0 | 1): Op => ({ name: "h", q });
const x = (q: 0 | 1): Op => ({ name: "x", q });
const cx = (control: 0 | 1, target: 0 | 1): Op => ({ name: "cx", control, target });
const r = Math.SQRT1_2;
const bell: Pair = [[r, 0], [0, 0], [0, 0], [r, 0]];

const amplitudes = (got: readonly Complex[], want: readonly Complex[]) =>
  got.forEach(([re, im], i) => {
    expect(re).toBeCloseTo(want[i]![0], 12);
    expect(im).toBeCloseTo(want[i]![1], 12);
  });

describe("order of qubits", () => {
  it("puts q0 on the right of the label", () => {
    expect(chances(runPair([x(0)]))).toEqual([0, 1, 0, 0]);
    expect(chances(runPair([x(1)]))).toEqual([0, 0, 1, 0]);
    expect(sample(runPair([x(0)]), 5, seeded(1))).toEqual({ "00": 0, "01": 5, "10": 0, "11": 0 });
    expect(sample(runPair([x(1)]), 5, seeded(1))).toEqual({ "00": 0, "01": 0, "10": 5, "11": 0 });
  });

  it("flips the target only when the control is 1", () => {
    // Index order 00, 01, 10, 11.
    const after = (control: 0 | 1, target: 0 | 1) =>
      [[], [x(0)], [x(1)], [x(0), x(1)]].map((start) => chances(runPair([...start, cx(control, target)])).indexOf(1));
    expect(after(0, 1)).toEqual([0, 3, 2, 1]);
    expect(after(1, 0)).toEqual([0, 1, 3, 2]);
  });

  it("refuses cx of a qubit with itself", () => {
    expect(() => applyOp(ZERO_PAIR, cx(0, 0))).toThrow();
  });
});

describe("gates on a pair", () => {
  it("makes the Bell state", () => {
    amplitudes(runPair([h(0), cx(0, 1)]), bell);
    const got = chances(runPair([h(0), cx(0, 1)]));
    [0.5, 0, 0, 0.5].forEach((p, i) => expect(got[i]).toBeCloseTo(p, 12));
  });

  it("acts on one qubit and leaves the other alone", () => {
    const gates: Gate[] = [{ name: "h" }, { name: "s" }, { name: "y" }, { name: "rx", angle: 37 }];
    const other: Gate[] = [{ name: "ry", angle: 64 }, { name: "p", angle: 51 }];
    // Each qubit run alone, then multiplied out: index = 2*q1 + q0.
    const a = run(gates), b = run(other);
    const product = [0, 1, 2, 3].map((i): Complex => {
      const [p, q] = a[(i & 1) as 0 | 1], [u, v] = b[(i >> 1) as 0 | 1];
      return [p * u - q * v, p * v + q * u];
    });
    amplitudes(runPair([...gates.map((g): Op => ({ ...g, q: 0 })), ...other.map((g): Op => ({ ...g, q: 1 }))]), product);
  });

  it("relies on a one-qubit apply that does not renormalise", () => {
    amplitudes(apply([[0.3, 0], [0, 0]], { name: "x" }), [[0, 0], [0.3, 0]]);
  });

  it("does not change its input", () => {
    applyOp(ZERO_PAIR, x(0));
    applyOp(ZERO_PAIR, cx(0, 1));
    expect(ZERO_PAIR).toEqual([[1, 0], [0, 0], [0, 0], [0, 0]]);
  });
});

describe("sample", () => {
  it("gives only the two Bell results, about half each", () => {
    const counts = sample(runPair([h(0), cx(0, 1)]), 10_000, seeded(42));
    expect(counts["01"] + counts["10"]).toBe(0);
    expect(counts["00"] + counts["11"]).toBe(10_000);
    expect(counts["00"] / 10_000).toBeCloseTo(0.5, 1);
  });

  it("never picks an impossible result at the edges of the random range", () => {
    const state = runPair([h(0), cx(0, 1)]);
    expect(sample(state, 1, () => 0)["00"]).toBe(1);
    expect(sample(state, 1, () => 1 - 1e-17)["11"]).toBe(1);
    expect(sample(runPair([h(0)]), 1, () => 0.9999999999999999)["01"]).toBe(1);
  });
});

describe("sameState", () => {
  it("ignores a global phase", () => {
    const turned: Pair = [[0, r], [0, 0], [0, 0], [0, r]];
    expect(sameState(bell, turned)).toBe(true);
    // Z X = i Y, so X then Z differs from Y only by a global phase.
    expect(sameState(run([{ name: "x" }, { name: "z" }]), run([{ name: "y" }]))).toBe(true);
  });

  it("sees a relative phase, other states and other sizes", () => {
    expect(sameState(run([{ name: "h" }]), run([{ name: "x" }, { name: "h" }]))).toBe(false);
    expect(sameState(bell, [[r, 0], [0, 0], [0, 0], [-r, 0]])).toBe(false);
    expect(sameState(bell, ZERO_PAIR)).toBe(false);
    expect(sameState(ZERO_PAIR, runPair([x(0)]))).toBe(false);
    expect(sameState(run([]), ZERO_PAIR)).toBe(false);
  });
});
