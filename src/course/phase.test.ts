import { describe, expect, it } from "vitest";
import { ONE, ZERO, apply, bloch, probabilityOfZero, run, type Gate, type State } from "../sim/qubit";
import { TOPICS } from "./index";
import { PHASE } from "./phase";
import { toQiskit } from "./qiskit";
import { MINUS, MINUS_I, PLUS, PLUS_I } from "./states";
import { expected, judge, real, type QuizTask } from "./task";

const task = (id: string) => PHASE.practice.find((t) => t.id === id) as Extract<QuizTask, { kind: "choice" }>;
/** Same state up to a global phase: the same point of the sphere. */
const same = (a: State, b: State) => bloch(a).every((v, i) => Math.abs(v - bloch(b)[i]!) < 1e-9);
const gates = (names: string, start: State) => run([...names].map((name) => ({ name }) as Gate), start);
const z = { name: "z" } as const;

describe("topic order", () => {
  it("puts the phase topic between Gates and the spy", () =>
    expect(TOPICS.map((t) => t.id)).toEqual(["qubit", "measurement", "gates", "phase", "spy", "write", "two", "entangle", "algorithms"]));
});

describe("what the lesson claims", () => {
  it("S leaves the circle of real amplitudes but not the odds", () => {
    const after = gates("s", PLUS);
    expect(Math.abs(bloch(after)[1])).toBeCloseTo(1, 9);
    expect(probabilityOfZero(after)).toBeCloseTo(0.5, 9);
  });

  it("four S come home, two make a Z", () => {
    for (let n = 1; n <= 4; n++) expect(same(gates("s".repeat(n), PLUS), PLUS), `${n}`).toBe(n === 4);
    expect(same(gates("ss", PLUS), apply(PLUS, z))).toBe(true);
    expect(same(gates("ss", PLUS), MINUS)).toBe(true);
  });

  it("S keeps the height", () => {
    for (let n = 1; n <= 4; n++) expect(bloch(gates("s".repeat(n), real(0.6, 0.8)))[2]).toBeCloseTo(-0.28, 9);
  });

  it("H alone does not tell |+i⟩ from |−i⟩, S then H does", () => {
    for (const start of [PLUS_I, MINUS_I]) expect(probabilityOfZero(gates("h", start))).toBeCloseTo(0.5, 9);
    expect(probabilityOfZero(gates("sh", PLUS_I))).toBeCloseTo(0, 9);
    expect(probabilityOfZero(gates("sh", MINUS_I))).toBeCloseTo(1, 9);
  });

  it("S multiplies b by i", () => expect(gates("s", PLUS)[1][1]).toBeCloseTo(Math.SQRT1_2, 9));
});

describe("practice", () => {
  it.each([["phase-minus", 25], ["phase-eighth", 50], ["phase-i", 75]] as const)("%s is %d%%", (id, want) => {
    const found = PHASE.practice.find((t) => t.id === id) as Extract<QuizTask, { kind: "percent" }>;
    expect(expected(found)).toBeCloseTo(want, 9);
    expect(judge(found, want)).toBe("right");
  });

  it("Z turns |+⟩ into the keyed option only", () => {
    const options = [PLUS, ONE, MINUS, PLUS_I];
    expect(options.flatMap((state, i) => (same(apply(PLUS, z), state) ? [i] : []))).toEqual([task("z-plus").correct]);
  });

  it("Z changes no histogram, so only “none” is right", () => {
    const changed = [ZERO, ONE, PLUS, MINUS].map((s) => Math.abs(probabilityOfZero(apply(s, z)) - probabilityOfZero(s)) > 1e-9);
    const options = [[false, true, false, false], [false, false, false, false], [false, false, true, true], [true, true, true, true]];
    expect(options.flatMap((o, i) => (String(o) === String(changed) ? [i] : []))).toEqual([task("z-histograms").correct]);
  });

  it("RZ leaves only |0⟩ and |1⟩ in place", () => {
    const still = (state: State) => [1, 37, 90, 180, 300].every((angle) => same(apply(state, { name: "rz", angle }), state));
    const options = [[PLUS, MINUS], [PLUS_I, MINUS_I], [], [ZERO, ONE]];
    expect(options.flatMap((pair, i) => (pair.length && pair.every(still) ? [i] : []))).toEqual([task("rz-still").correct]);
    expect([ZERO, ONE, PLUS, MINUS, PLUS_I, MINUS_I].filter(still)).toEqual([ZERO, ONE]);
  });
});

describe("Qiskit code for complex states", () => {
  /** Reads the preparation lines back and runs them on our simulator. */
  const prepared = (state: State) =>
    toQiskit(state, [], 1).split("\n").reduce<State>((now, line) => {
      let m;
      if (line === "qc.x(0)") return apply(now, { name: "x" });
      if ((m = /^qc\.ry\(2 \* atan2\((.+), (.+)\), 0\)$/.exec(line)))
        return apply(now, { name: "ry", angle: (360 * Math.atan2(Number(m[1]), Number(m[2]))) / Math.PI });
      if ((m = /^qc\.p\(radians\((.+)\), 0\)$/.exec(line))) return apply(now, { name: "p", angle: Number(m[1]) });
      return now;
    }, ZERO);

  it("prepares the same state up to a global phase", () => {
    const states: State[] = [
      ZERO, ONE, PLUS, MINUS, PLUS_I, MINUS_I, real(0.6, -0.8), [[0, 0], [0, 1]], [[0, 1], [0, 0]],
      gates("h", PLUS_I), gates("s", real(0.6, 0.8)), gates("sh", MINUS),
      ...PHASE.practice.flatMap((t) => (t.kind === "percent" ? [t.state] : [])),
    ];
    for (const state of states) {
      const got = bloch(prepared(state));
      bloch(state).forEach((v, i) => expect(got[i]).toBeCloseTo(v, 5));
    }
  });

  it("writes the phase gate and its import", () => {
    const code = toQiskit(PLUS_I, [], 100);
    expect(code).toContain("from math import atan2, radians");
    expect(code).toContain("qc.p(radians(90), 0)");
    expect(toQiskit(PLUS, [], 100)).not.toContain("qc.p(");
  });
});
