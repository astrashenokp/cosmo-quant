import { describe, expect, it } from "vitest";
import { probabilityOfZero, run, type Gate, type State } from "../sim/qubit";
import { sameState, type Op } from "../sim/pair";
import { TOPICS, tasksOf } from "./index";
import { MAX_LENGTH } from "./parse";
import { QUBIT } from "./qubit";
import { real, type PairWriteTask, type Task, type WriteTask } from "./task";
import { WRITE, predicted, probeStarts, reaches, reachesPair, readProgram, wrongGuess } from "./write";

const tasks = TOPICS.flatMap(tasksOf);
const writes = tasks.filter((task): task is WriteTask => task.kind === "write");
const choice = (id: string) => tasks.find((task) => task.id === id) as Extract<Task, { kind: "choice" }>;
const code = (names: readonly string[]) => names.map((name) => `qc.${name}(0)`).join("\n");
const task = writes.find((item) => item.id === "write-no-x")!;

describe("write tasks", () => {
  it.each(writes)("$id is solved by its answer, typed as text", (item) => {
    const program = readProgram(code(item.answer), item);
    expect(program.ok && reaches(item, program.gates)).toBe(true);
    expect(probeStarts(item).length).toBeGreaterThan(0);
  });

  it.each(writes)("$id is not solved by an empty program", (item) => expect(reaches(item, [])).toBe(false));

  it("does not accept a program that meets only one of two goals", () => {
    const challenge = WRITE.challenge as WriteTask;
    // h s s h is x; h alone or x-like shortcuts must satisfy both starts.
    expect(reaches(challenge, [{ name: "x" }])).toBe(true);
    expect(reaches(challenge, [{ name: "h" }, { name: "s" }, { name: "s" }, { name: "s" }])).toBe(false);
    expect(readProgram("qc.x(0)", challenge)).toEqual({ ok: false, error: "not-allowed", line: 1, gate: "x" });
  });

  it("names the problem and its line", () => {
    expect(readProgram("# go\n\nqc.h(0)\nqc.h(1)", task)).toEqual({ ok: false, error: "bad-line", line: 4 });
    expect(readProgram("qc.h(0)\nqc.x(0)", task)).toEqual({ ok: false, error: "not-allowed", line: 2, gate: "x" });
    expect(readProgram(code(["h", "z", "h", "z"]), task)).toEqual({ ok: false, error: "too-many" });
    expect(readProgram(code(Array<string>(20).fill("h")), task)).toEqual({ ok: false, error: "too-many" });
    expect(readProgram("#".repeat(MAX_LENGTH + 1), task)).toEqual({ ok: false, error: "too-long" });
  });

  it("does not count comments and blank lines as gate lines", () =>
    expect(readProgram("# a\n\nqc.h(0) # b\r\nqc.z(0)\nqc.h(0)\n", task).ok).toBe(true));

  it("keys write-read as the only program that always measures 1", () => {
    const item = choice("write-read");
    const ones = item.options.map((option) => {
      const gates = option.en.split(", ").map((part) => ({ name: part[0] }) as Gate);
      return probabilityOfZero(run(gates)) < 1e-9;
    });
    expect(ones).toEqual(item.options.map((_, i) => i === item.correct));
  });
});

describe("a wrong guess about a typed two-qubit program", () => {
  const oracle = tasks.find((item) => item.id === "algo-oracle") as PairWriteTask;
  const guesses = [[0], [1], [2]];

  it("does not count when no option on offer fits the program", () => {
    // Run twice inside the frame this gives 11 every time, which no option says.
    const ops: Op[] = [{ name: "cx", control: 0, target: 1 }, { name: "h", q: 1 }];
    expect(guesses.map((guess) => predicted(oracle, ops, guess))).toEqual([false, false, false]);
    expect(guesses.map((guess) => wrongGuess(oracle, ops, guess))).toEqual([false, false, false]);
  });

  it("counts when some option fits, even if the goal is missed", () => {
    // The empty program leaves the four bars equal: "25% each".
    expect(reachesPair(oracle, [])).toBe(false);
    expect(guesses.map((guess) => wrongGuess(oracle, [], guess))).toEqual([true, false, true]);
  });
});

describe("The qubit: exactly the keyed option is true", () => {
  const keyed = (id: string, truths: boolean[]) => {
    expect(truths).toHaveLength(choice(id).options.length);
    expect(truths.flatMap((truth, i) => (truth ? [i] : []))).toEqual([choice(id).correct]);
  };
  const r = Math.SQRT1_2;

  it("qubit-valid: only one option has squares that add up to 1", () => {
    keyed("qubit-valid", ([[0.5, 0.5], [0.7, 0.3], [0.6, -0.8], [1, 1]] as const)
      .map(([a, b]) => Math.abs(a * a + b * b - 1) < 1e-9));
  });

  it("qubit-one-shot: only b ≠ 0 holds for every state that can answer 1", () => {
    const states: State[] = [real(0, 1), real(r, r), real(0.8, 0.6), real(0.6, -0.8)];
    const possible = states.filter((state) => probabilityOfZero(state) < 1);
    keyed("qubit-one-shot", [
      possible.every((s) => sameState(s, real(0, 1))),
      possible.every((s) => 1 - probabilityOfZero(s) > 0.5),
      possible.every((s) => s[0][0] === 0),
      possible.every((s) => s[1][0] !== 0),
    ]);
  });

  it("qubit-hidden: only the pair with both signs flipped is one state", () => {
    const pairs = [[real(0.6, 0.8), real(0.6, -0.8)], [real(0.6, 0.8), real(-0.6, -0.8)], [real(0.6, 0.8), real(0.8, 0.6)]] as const;
    const alike = pairs.map(([a, b]) => sameState(a, b));
    keyed("qubit-hidden", [...alike, !alike.some(Boolean)]);
  });

  it("gives a hint for every wrong option and none for the right one", () => {
    for (const item of QUBIT.practice)
      if (item.kind === "choice" && item.why) expect(item.why.map((w) => w === null)).toEqual(item.options.map((_, i) => i === item.correct));
  });
});
