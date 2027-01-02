import { describe, expect, it } from "vitest";
import { apply, probabilityOfZero, run, type State } from "../sim/qubit";
import { TOPICS, parseSolved, tasksOf } from "./index";
import { MEASUREMENT } from "./measurement";
import { expected, judge, parseAnswer, real, type QuizTask } from "./task";

const tasks = TOPICS.flatMap(tasksOf);
const task = (id: string) => tasks.find((t) => t.id === id) as QuizTask;
const value = (id: string) => expected(task(id) as Exclude<QuizTask, { kind: "choice" }>);
const close = (a: State, b: State) => a.flat().forEach((n, i) => expect(n).toBeCloseTo(b.flat()[i]!, 9));

describe("textbook answers", () => {
  // Worked out by hand; where the book prints a result, it is the same.
  it.each([
    ["minus-both", 36], ["minus-one", 64], ["roots", 100 / 3], ["twice", 1000],
    ["peek-zero", 250], ["peek-one", 750], ["three-rounds", 125],
    ["x-h", 5000], ["x-h-h", 0], ["h-z-h", 1000], ["turn-120", 250],
    ["qubit-missing", 36], ["qubit-twice", 360],
  ] as const)("%s is %d", (id, want) => expect(value(id)).toBeCloseTo(want, 9));

  it("uses only valid states and unique ids", () => {
    const states = TOPICS.flatMap((topic) => topic.lesson.flatMap((s) => s.states.map((c) => c.state)));
    for (const [[a, ai], [b, bi]] of states) expect(a * a + ai * ai + b * b + bi * bi).toBeCloseTo(1, 9);
    expect(probabilityOfZero(MEASUREMENT.lesson[3]!.states[0]!.state)).toBeCloseTo(0.36, 9);
    expect(new Set(tasks.map((t) => t.id)).size).toBe(tasks.length);
  });

  it("has every text in both languages", () => {
    const texts = [
      ...TOPICS.flatMap((topic) => topic.lesson.flatMap((s) => [s.title, s.body])),
      ...tasks.flatMap((t) => [t.ask, t.solution, ...(t.kind === "choice" ? [...t.options, ...t.demos.map((d) => d.label), ...(t.why ?? []).filter((w) => w !== null)] : [])]),
    ];
    for (const text of texts) {
      expect(text.en).toBeTruthy();
      expect(text.uk).toBeTruthy();
    }
  });
});

describe("multiple-choice keys agree with the simulator", () => {
  const demo = (id: string, i: number) => {
    const found = task(id);
    if (found.kind !== "choice") throw new Error("not a choice");
    const d = found.demos[i]!;
    return run(d.circuit, d.start);
  };
  const h = Math.SQRT1_2;

  it("applying M again can give either state", () => {
    close(demo("m-zero", 0), real(1, 0));
    close(demo("m-zero", 1), real(0, 1));
    close(demo("m-one", 0), real(0, 1));
    close(demo("m-one", 1), real(-1, 0));
  });

  it("X is the mirror over b = a", () => close(demo("mirror", 0), real(0.8, 0.6)));

  it("Ref(θ) is Z followed by a turn of 2θ, and no other option", () => {
    close(demo("reflection-recipe", 1), demo("reflection-recipe", 0));
    close(demo("reflection-recipe", 0), real(1.4 * h, -0.2 * h));
    for (const theta of [10, 37, 80]) {
      const rad = (theta * Math.PI) / 180;
      const [a, b] = [0.6, 0.8];
      const want = real(Math.cos(2 * rad) * a + Math.sin(2 * rad) * b, Math.sin(2 * rad) * a - Math.cos(2 * rad) * b);
      const ry = (circle: number) => ({ name: "ry" as const, angle: 2 * circle });
      close(apply(apply(real(a, b), { name: "z" }), ry(2 * theta)), want);
      for (const wrong of [
        apply(apply(real(a, b), ry(2 * theta)), { name: "z" }),
        apply(apply(real(a, b), { name: "z" }), ry(theta)),
        apply(apply(real(a, b), { name: "x" }), ry(theta)),
      ]) expect(Math.abs(wrong[0][0] - want[0][0]) + Math.abs(wrong[1][0] - want[1][0])).toBeGreaterThan(0.05);
    }
  });
});

describe("Gates: exactly the keyed option is true", () => {
  const choice = (id: string) => task(id) as Extract<QuizTask, { kind: "choice" }>;
  const same = (a: State, b: State) => a.flat().every((n, i) => Math.abs(n - b.flat()[i]!) < 1e-9);
  const keyed = (id: string, truths: boolean[]) => {
    expect(truths).toHaveLength(choice(id).options.length);
    expect(truths.flatMap((truth, i) => (truth ? [i] : []))).toEqual([choice(id).correct]);
  };
  const reached = (id: string) => choice(id).demos.map((d) => run(d.circuit, d.start));
  const always = (states: State[], want: State) => states.every((s) => same(s, want));
  const r = Math.SQRT1_2;

  it("m-zero", () => {
    const states = reached("m-zero");
    const both = [real(1, 0), real(0, 1)].every((want) => states.some((s) => same(s, want)));
    keyed("m-zero", [always(states, real(1, 0)), always(states, real(0, 1)), both, always(states, real(r, r))]);
  });

  it("m-one", () => {
    const states = reached("m-one");
    const both = [real(0, 1), real(-1, 0)].every((want) => states.some((s) => same(s, want)));
    keyed("m-one", [both, always(states, real(0, 1)), always(states, real(-1, 0)), always(states, real(r, -r))]);
  });

  it("mirror", () => {
    const mirrors = (name: "x" | "z" | "h") =>
      [real(1, 0), real(0.6, 0.8)].every((s) => same(apply(s, { name }), real(s[1][0], s[0][0])));
    const found = [mirrors("x"), mirrors("z"), mirrors("h")];
    keyed("mirror", [...found, !found.some(Boolean)]);
  });

  it("reflection-recipe", () => {
    const ry = (circle: number) => ({ name: "ry" as const, angle: 2 * circle });
    const z = { name: "z" as const };
    const recipes = [
      (t: number) => [z, ry(2 * t)], (t: number) => [ry(2 * t), z],
      (t: number) => [z, ry(t)], (t: number) => [{ name: "x" as const }, ry(t)],
    ];
    keyed("reflection-recipe", recipes.map((recipe) => [10, 37, 80].every((theta) => {
      const rad = (2 * theta * Math.PI) / 180;
      return [[1, 0], [0.6, 0.8]].every(([a, b]) => same(
        run(recipe(theta), real(a!, b!)),
        real(Math.cos(rad) * a! + Math.sin(rad) * b!, Math.sin(rad) * a! - Math.cos(rad) * b!),
      ));
    })));
  });
});

describe("answers", () => {
  it.each([["36", 36], ["36%", 36], [" 9/25 ", 36], ["33,3", 33.3]] as const)("reads %s", (text, value) =>
    expect(parseAnswer(text, "percent")).toBeCloseTo(value, 9));

  it.each(["", "abc", "-5", "1/0", "1e3", "9/25%"])("rejects %j", (text) => expect(parseAnswer(text, "percent")).toBeNull());

  it.each(["1/4", "25%", "-3"])("does not take %s for a count", (text) => expect(parseAnswer(text, "count")).toBeNull());

  it.each(["1000", "1,000", "1 000"])("reads %s runs", (text) => expect(parseAnswer(text, "count")).toBe(1000));

  it("wants a certain result exactly", () => {
    expect(judge(task("twice"), 1000)).toBe("right");
    expect(judge(task("twice"), 998)).toBe("wrong");
    expect(judge(task("peek-zero"), 249)).toBe("right");
    expect(judge(task("peek-one"), 250)).toBe("forgot-stopped");
    expect(judge(task("minus-both"), 1, true)).toBe("wrong");
  });

  it("names typical slips", () => {
    expect(judge(task("minus-both"), 60)).toBe("amplitude");
    expect(judge(task("minus-both"), 64)).toBe("other-outcome");
    expect(judge(task("minus-both"), 0.36)).toBe("not-percent");
    expect(judge(task("roots"), 33)).toBe("right");
    expect(judge(task("peek-zero"), 750)).toBe("other-outcome");
    expect(judge(task("peek-zero"), 500)).toBe("wrong");
  });

  it('treats both edges of "about" the same', () => {
    for (const [id, low, high] of [["x-h", 4900, 5100], ["turn-120", 240, 260], ["peek-zero", 240, 260]] as const) {
      for (const answer of [low, high]) expect(judge(task(id), answer), `${id} ${answer}`).toBe("right");
      for (const answer of [low - 1, high + 1]) expect(judge(task(id), answer)).not.toBe("right");
    }
  });

  it("restores only known solved tasks", () => {
    expect(parseSolved('["roots","<b>"]')).toEqual(["roots"]);
    for (const bad of [null, "", "{}", "null", "x"]) expect(parseSolved(bad)).toEqual([]);
  });
});
