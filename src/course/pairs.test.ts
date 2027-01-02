// "Two qubits", "Entanglement" and "First algorithms": every key, solution and box against the simulator.
import { describe, expect, it } from "vitest";
import { chances, measureQubit, runPair, sameState, ZERO_PAIR, type Op, type Pair } from "../sim/pair";
import { ALGORITHMS } from "./algorithms";
import { BOXES, cx, h, MIRROR, opsOf, x } from "./boxes";
import { ENTANGLE } from "./entangle";
import { TOPICS, tasksOf } from "./index";
import { parse } from "./parse";
import { realPair, type PairWriteTask, type Task } from "./task";
import { TWO } from "./two";
import { framed, predicted, reachesPair, readPairProgram } from "./write";

const tasks = TOPICS.flatMap(tasksOf);
const task = (id: string) => tasks.find((item) => item.id === id)!;
const write = (id: string) => task(id) as PairWriteTask;
const R = Math.SQRT1_2;
const program = (code: string) => {
  const parsed = parse(code, 2);
  if (!parsed.ok) throw new Error(code);
  return parsed.ops;
};
/** Chances after the lines, from 00. */
const odds = (...ops: Op[]) => chances(runPair(ops));
const possible = (p: readonly number[]) => ["00", "01", "10", "11"].filter((_, i) => p[i]! > 1e-9);
const near = (a: readonly number[], b: readonly number[]) => a.every((p, i) => Math.abs(p - b[i]!) < 1e-9);
/** Chance that qubit 0 reads 1. */
const one = (p: readonly number[]) => p[1]! + p[3]!;
const keyed = (id: string, truths: boolean[]) => {
  const item = task(id) as Extract<Task, { kind: "choice" }>;
  expect(truths).toHaveLength(item.options.length);
  expect(truths.flatMap((truth, i) => (truth ? [i] : []))).toEqual([item.correct]);
};
/** The one result a certain circuit gives, as an option list. */
const certain = (id: string, ops: Op[]) => {
  const item = task(id) as Extract<Task, { kind: "choice" }>;
  const result = possible(odds(...ops));
  keyed(id, item.options.map((option) => result.length === 1 && option.en === result[0]));
};

describe("measuring one qubit", () => {
  const bell = runPair([h(0), cx(0, 1)]);

  it("collapses both qubits of a Bell pair", () => {
    for (const q of [0, 1] as const) {
      expect(chances(measureQubit(bell, q, () => 0.1).after)[0]).toBeCloseTo(1, 9);
      expect(chances(measureQubit(bell, q, () => 0.9).after)[3]).toBeCloseTo(1, 9);
    }
  });

  it("keeps the other qubit and the signs, and never gives an impossible result", () => {
    const pair = runPair([h(0), h(1), cx(0, 1), h(0)]);
    const { result, after } = measureQubit(pair, 1, () => 0.2);
    expect(chances(after).reduce((a, b) => a + b)).toBeCloseTo(1, 9);
    after.forEach(([re], i) => {
      if (((i >> 1) & 1) !== result) expect(re).toBe(0);
      else expect(Math.sign(re)).toBe(Math.sign(pair[i]![0]));
    });
    expect(measureQubit(ZERO_PAIR, 0, () => 0.999999).result).toBe(0);
    expect(measureQubit(runPair([x(1)]), 1, () => 0).result).toBe(1);
  });
});

describe("Two qubits", () => {
  it("starts the last step at 0.6|00⟩ + 0.8|01⟩", () =>
    expect(sameState(runPair(TWO.lesson[3]!.pair!.prepare), realPair(0.6, 0.8, 0, 0))).toBe(true));

  it("keys the tasks", () => {
    certain("two-idle", [x(1), cx(0, 1)]);
    certain("two-back", [x(0), cx(0, 1), cx(1, 0)]);
    const appear = possible(odds(h(1), cx(0, 1))).join();
    keyed("two-control-zero", [appear === "00,11", appear === "00,01", appear === "00,01,10,11", appear === "00,10"]);
    const flat = odds(h(0), h(1), cx(0, 1));
    keyed("two-flat", [[0.5, 0, 0, 0.5], [0.25, 0.25, 0.25, 0.25], [0.5, 0.25, 0, 0.25], [0.5, 0, 0.5, 0]].map((p) => near(flat, p)));
  });

  it("keys the kickback challenge", () => {
    const p = odds(x(1), h(0), h(1), cx(0, 1), h(0));
    const followsQubit1 = p[1]! < 1e-9 && p[2]! < 1e-9;
    keyed("two-kickback", [Math.abs(one(p) - 0.5) < 1e-9, one(p) < 1e-9, one(p) > 1 - 1e-9, followsQubit1]);
  });
});

describe("Entanglement", () => {
  it("starts the Bell steps at a Bell pair", () => {
    for (const i of [1, 3]) expect(sameState(runPair(ENTANGLE.lesson[i]!.pair!.prepare), realPair(R, 0, 0, R))).toBe(true);
  });

  it("gives all four results after h on both halves of 00 or 11, unlike the Bell pair", () => {
    expect(odds(h(0), h(1)).every((p) => p > 0.2)).toBe(true);
    expect(possible(odds(h(0), cx(0, 1), h(0), h(1)))).toEqual(["00", "11"]);
  });

  it("keys the tasks", () => {
    const appear = possible(odds(h(0), x(1), cx(0, 1))).join();
    keyed("ent-opposite", [appear === "00,11", appear === "10,11", appear === "01,10", appear === "00,01,10,11"]);

    const bell = runPair([h(0), cx(0, 1)]);
    const alice = measureQubit(bell, 0, () => 0.9);
    expect(alice.result).toBe(1);
    const bob = chances(runPair([h(1)], alice.after));
    const bobOne = bob[2] + bob[3];
    keyed("ent-then-h", [bobOne > 1 - 1e-9, Math.abs(bobOne - 0.5) < 1e-9, bobOne < 1e-9]);

    // Bob's chance is one half whether Alice measured (on average) or not.
    const untouched = chances(bell);
    expect(untouched[2] + untouched[3]).toBeCloseTo(0.5, 9);
    const mixed = [0.1, 0.9].map((r) => chances(measureQubit(bell, 0, () => r).after));
    expect((mixed[0]![2]! + mixed[0]![3]! + mixed[1]![2]! + mixed[1]![3]!) / 2).toBeCloseTo(0.5, 9);

    // A state is two separate qubits exactly when a00*a11 = a01*a10.
    const states: Pair[] = [realPair(R, 0, 0, R), realPair(0, R, -R, 0), realPair(0.5, 0.5, 0.5, -0.5), realPair(0.5, -0.5, 0.5, -0.5)];
    keyed("ent-which", states.map(([a, b, c, d]) => Math.abs(a[0] * d[0] - b[0] * c[0]) < 1e-9));
  });
});

describe("First algorithms", () => {
  const deutsch = (box: readonly Op[], ...first: Op[]) => odds(...first, h(0), h(1), ...box, h(0));

  it("has Deutsch boxes that compute their function", () => {
    const f = (box: readonly Op[], input: 0 | 1) => {
      const p = odds(...(input ? [x(0)] : []), ...box);
      return p[2] + p[3] > 0.5 ? 1 : 0;
    };
    expect(BOXES.deutsch.map((box) => [f(box, 0), f(box, 1)])).toEqual([[0, 0], [1, 1], [0, 1], [1, 0]]);
  });

  it("tells a constant box from a balanced one in one call", () =>
    expect(BOXES.deutsch.map((box) => Math.round(one(deutsch(box, x(1)))))).toEqual([0, 0, 1, 1]));

  it("marks one card each, and the mirror then shows it with a minus", () => {
    BOXES.card.forEach((box, marked) => {
      const start = realPair(0.1, 0.3, 0.5, Math.sqrt(0.65));
      const after = runPair(box, start);
      after.forEach(([re], i) => expect(re).toBeCloseTo((i === marked ? -1 : 1) * start[i]![0], 9));
      const found = runPair([h(0), h(1), ...box, ...MIRROR]);
      found.forEach(([re], i) => expect(re).toBeCloseTo(i === marked ? -1 : 0, 9));
    });
  });

  it("has a mirror that reflects about the average and then flips every sign", () => {
    const start = [0.1, 0.3, 0.5, Math.sqrt(0.65)] as const;
    const mean = start.reduce((a, b) => a + b) / 4;
    runPair(MIRROR, realPair(...start)).forEach(([re], i) => expect(re).toBeCloseTo(-(2 * mean - start[i]!), 9));
  });

  it("keys the tasks", () => {
    const not = one(deutsch([cx(0, 1), x(1)], x(1)));
    keyed("algo-not", [not < 1e-9, not > 1 - 1e-9, Math.abs(not - 0.5) < 1e-9, false]);
    const results = BOXES.deutsch.map((box) => Math.round(one(deutsch(box, x(1)))));
    // The boxes that give 0 are f = 0 and f = 1: they agree on "match" and on nothing else.
    expect(results.flatMap((r, i) => (r === 0 ? [i] : []))).toEqual([0, 1]);
    keyed("algo-learned", [false, false, false, true]);
    const forgot = one(deutsch([cx(0, 1)]));
    keyed("algo-forgot", [forgot < 1e-9, forgot > 1 - 1e-9, Math.abs(forgot - 0.5) < 1e-9]);
    BOXES.card.forEach((box, marked) => {
      const chance = odds(h(0), h(1), ...box)[marked]!;
      keyed("algo-too-early", [0, 0.25, 0.5, 1].map((p) => Math.abs(chance - p) < 1e-9));
    });
  });
});

describe("two-qubit programs", () => {
  const writes = tasks.filter((item): item is PairWriteTask => item.kind === "write-pair");

  it("covers both write tasks", () => expect(writes.map((item) => item.id)).toEqual(["ent-singlet", "algo-oracle"]));

  it.each(writes)("$id is solved by its answer, typed as text, and not by nothing", (item) => {
    const read = readPairProgram(item.answer, item);
    expect(read.ok && reachesPair(item, read.ops)).toBe(true);
    expect(reachesPair(item, [])).toBe(false);
  });

  it("names the answers in the solutions", () => {
    for (const item of writes) {
      const lines = item.answer.split("\n").map((line) => line.slice(3));
      for (const text of Object.values(item.solution)) expect(text).toContain(lines.join(", "));
    }
  });

  it("enforces the allowed gates, the line limit and the qubit numbers", () => {
    const oracle = write("algo-oracle");
    expect(readPairProgram("qc.z(0)", oracle)).toEqual({ ok: false, error: "not-allowed", line: 1, gate: "z" });
    expect(readPairProgram("qc.x(0)\nqc.cx(0, 0)", oracle)).toEqual({ ok: false, error: "bad-line", line: 2 });
    expect(readPairProgram("qc.x(2)", oracle)).toEqual({ ok: false, error: "bad-line", line: 1 });
    expect(readPairProgram(Array<string>(6).fill("qc.x(0)").join("\n"), oracle)).toEqual({ ok: false, error: "too-many" });
    expect(readPairProgram("qc.z(1)", write("ent-singlet")).ok).toBe(true);
  });

  it("does not take the mark of 11 for the mark of 10", () =>
    expect(reachesPair(write("algo-oracle"), program("qc.h(1)\nqc.cx(0, 1)\nqc.h(1)"))).toBe(false));

  it("judges the singlet prediction with the simulator", () => {
    const item = write("ent-singlet");
    const ops = program(item.answer);
    const subsets = Array.from({ length: 16 }, (_, mask) => [0, 1, 2, 3].filter((i) => mask & (1 << i)));
    const right = subsets.filter((guess) => predicted(item, ops, guess));
    expect(right).toHaveLength(1);
    expect(right[0]!.map((i) => ["00", "01", "10", "11"][i])).toEqual(possible(odds(x(0), ...ops)));
  });

  it("keys the oracle prediction: 25% each", () => {
    const item = write("algo-oracle");
    const ops = program(item.answer);
    expect([0, 1, 2].map((i) => predicted(item, ops, [i]))).toEqual([false, true, false]);
    expect(chances(framed(item, ops))[2]).toBeCloseTo(1, 9);
  });
});

describe("two-qubit lessons", () => {
  const steps = [TWO, ENTANGLE, ALGORITHMS].flatMap((topic) => topic.lesson);

  it("has a gate list behind every button", () => {
    for (const step of steps) {
      const { lines, box } = step.pair!;
      for (const line of lines) {
        if (line === "box") expect(box).toBeDefined();
        else expect(opsOf(line).length).toBeGreaterThan(0);
      }
    }
  });

  it("has every prediction text and note in both languages", () => {
    const texts = [
      ...tasks.flatMap((item) => item.kind !== "write-pair" ? [] :
        [item.predict.ask, ...(item.predict.kind === "chances" ? item.predict.options.map((o) => o.label) : [])]),
      ...TOPICS.flatMap((topic) => (topic.note ? [topic.note] : [])),
    ];
    for (const text of texts) expect(text.en && text.uk).toBeTruthy();
  });
});
