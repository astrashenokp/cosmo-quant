// Topic "Write your own circuit": lesson, tasks and the rules for a typed program. All our own.
import { ONE, ZERO, run, type Gate, type State } from "../sim/qubit";
import { chances, runPair, sameState, type Op } from "../sim/pair";
import { MAX_LENGTH, parse } from "./parse";
import { MINUS, MINUS_I, PLUS, PLUS_I } from "./states";
import type { LessonStep, PairWriteTask, PracticeTask, Task, Text, Topic, WriteTask } from "./task";

type Rejected =
  | { ok: false; error: "bad-line"; line: number }
  | { ok: false; error: "not-allowed"; line: number; gate: string }
  | { ok: false; error: "too-many" | "too-long" };
export type Program = { ok: true; gates: Gate[] } | Rejected;
export type PairProgram = { ok: true; ops: Op[] } | Rejected;

/** Reads a typed program: one line at a time, so that a complaint can name its line. */
function readOps(source: string, qubits: 1 | 2, allowed: readonly string[], maxLines: number): PairProgram {
  if (source.length > MAX_LENGTH) return { ok: false, error: "too-long" };
  const ops: Op[] = [];
  for (const [i, text] of source.split(/\r\n|\r|\n/).entries()) {
    const parsed = parse(text, qubits);
    if (!parsed.ok) return { ok: false, error: "bad-line", line: i + 1 };
    const op = parsed.ops[0];
    if (!op) continue;
    if (!allowed.includes(op.name)) return { ok: false, error: "not-allowed", line: i + 1, gate: op.name };
    ops.push(op);
  }
  return ops.length > maxLines ? { ok: false, error: "too-many" } : { ok: true, ops };
}

export function readProgram(source: string, task: WriteTask): Program {
  const read = readOps(source, 1, task.allowed, task.maxLines);
  // With one qubit the parser never returns cx, and the qubit is always 0.
  return read.ok ? { ok: true, gates: read.ops.map((op) => ({ name: op.name }) as Gate) } : read;
}

export const readPairProgram = (source: string, task: PairWriteTask) => readOps(source, 2, task.allowed, task.maxLines);

/** Every test start ends on its goal; a factor in front of the whole state does not count. */
export const reaches = (task: WriteTask, gates: readonly Gate[]) =>
  task.tests.every(({ start, goal }) => sameState(run(gates, start), goal));

export const reachesPair = (task: PairWriteTask, ops: readonly Op[]) =>
  task.tests.every(({ start, goal }) => sameState(runPair(ops, start), goal));

/** What the task shows after a run: the program inside its frame, from 00. */
export const framed = (task: PairWriteTask, ops: readonly Op[]) =>
  runPair([...(task.frame?.before ?? []), ...ops, ...(task.frame?.after ?? [])]);

/**
 * Whether a prediction fits the program. For "results" the guess lists the indexes of 00..11
 * that can appear; for "chances" it holds the index of one option.
 */
export function predicted(task: PairWriteTask, ops: readonly Op[], guess: readonly number[]): boolean {
  const ask = task.predict;
  if (ask.kind === "results") {
    const odds = chances(runPair([...ask.before, ...ops]));
    return odds.every((p, i) => p > 1e-9 === guess.includes(i));
  }
  // The program runs twice in a row inside its frame.
  const odds = chances(framed(task, [...ops, ...ops]));
  const option = ask.options[guess[0] ?? -1];
  return guess.length === 1 && !!option && odds.every((p, i) => Math.abs(p - option.chances[i]!) < 1e-9);
}

/**
 * Whether the guess counts against the player. A program that misses the goal can give chances
 * that no option names; then there was no right answer to pick.
 */
export function wrongGuess(task: PairWriteTask, ops: readonly Op[], guess: readonly number[]): boolean {
  const ask = task.predict;
  const answerable = ask.kind === "results" || reachesPair(task, ops) || ask.options.some((_, i) => predicted(task, ops, [i]));
  return answerable && !predicted(task, ops, guess);
}

/** Starts to predict from: never one the task already talks about. */
export const probeStarts = (task: WriteTask): State[] =>
  [PLUS, MINUS, PLUS_I, MINUS_I].filter((probe) => !task.tests.some(({ start }) => sameState(start, probe)));

const same = (label: string): Text => ({ en: label, uk: label });

const LESSON: readonly LessonStep[] = [
  {
    title: { en: "A button is a line", uk: "Кнопка це рядок" },
    body: {
      en: "Press X, then open “The same in Qiskit” and read the new line. The 0 is the number of the qubit.",
      uk: "Натисни X, відкрий «Те саме у Qiskit» і прочитай новий рядок. 0 це номер кубіта.",
    },
    states: [{ label: "|0⟩", state: ZERO }],
    gates: ["x"],
  },
  {
    title: { en: "Read before you press", uk: "Прочитай, перш ніж тиснути" },
    body: {
      en: "Say where qc.h(0) will send the arrow. Then press H. Press it once more.",
      uk: "Скажи, куди qc.h(0) переведе стрілку. Тоді натисни H. Натисни ще раз.",
    },
    states: [{ label: "|0⟩", state: ZERO }, { label: "|1⟩", state: ONE }],
    gates: ["h"],
  },
  {
    title: { en: "Top to bottom", uk: "Згори вниз" },
    body: {
      en: "Lines run one after another. Try X then H. Prepare again and try H then X.",
      uk: "Рядки виконуються по черзі. Спробуй X, потім H. Приготуй знову: H, потім X.",
    },
    states: [{ label: "|0⟩", state: ZERO }],
    gates: ["x", "h"],
  },
];

const PRACTICE: readonly PracticeTask[] = [
  {
    id: "write-no-x", from: "", kind: "write", allowed: ["h", "z"], maxLines: 3,
    tests: [{ start: ZERO, goal: ONE }], answer: ["h", "z", "h"],
    ask: { en: "Get from |0⟩ to |1⟩. You have only h and z.", uk: "Переведи |0⟩ в |1⟩. Є лише h і z." },
    solution: { en: "h, z, h. H moves to the side, Z turns, H brings it down.", uk: "h, z, h. H виводить убік, Z повертає, H опускає вниз." },
  },
  {
    id: "write-minus", from: "", kind: "write", allowed: ["x", "h"], maxLines: 2,
    tests: [{ start: ZERO, goal: MINUS }], answer: ["x", "h"],
    ask: { en: "Make |−⟩ from |0⟩.", uk: "Зроби |−⟩ з |0⟩." },
    solution: { en: "x, then h. The other order gives |+⟩.", uk: "x, потім h. Інший порядок дає |+⟩." },
  },
  {
    id: "write-minus-i", from: "", kind: "write", allowed: ["h", "s"], maxLines: 4,
    tests: [{ start: ZERO, goal: MINUS_I }], answer: ["h", "s", "s", "s"],
    ask: { en: "Make |−i⟩ from |0⟩.", uk: "Зроби |−i⟩ з |0⟩." },
    solution: { en: "h, s, s, s. Three quarter turns from |+⟩.", uk: "h, s, s, s. Три чверті оберту від |+⟩." },
  },
  {
    id: "write-read", from: "", kind: "choice", demos: [], correct: 1,
    options: [same("h(0), h(0)"), same("h(0), s(0), s(0), h(0)"), same("x(0), h(0), h(0), x(0)"), same("z(0), x(0), x(0)")],
    ask: { en: "Start in |0⟩. Which program always measures 1?", uk: "Старт |0⟩. Яка програма завжди дає 1?" },
    solution: {
      en: "Two s make z, and h z h acts like x. The other three end in |0⟩.",
      uk: "Два s дають z, а h z h діє як x. Решта три закінчуються в |0⟩.",
    },
  },
];

const CHALLENGE: Task = {
  id: "write-build-x", from: "", kind: "write", allowed: ["h", "s"], maxLines: 4,
  tests: [{ start: ZERO, goal: ONE }, { start: PLUS, goal: PLUS }], answer: ["h", "s", "s", "h"],
  ask: {
    en: "X is broken. Build it from h and s. Your program must send |0⟩ to |1⟩ and leave |+⟩ where it is.",
    uk: "X зламався. Збери його з h та s. Програма має переводити |0⟩ в |1⟩, а |+⟩ лишати на місці.",
  },
  solution: { en: "h, s, s, h. Two s make z, and h z h is x.", uk: "h, s, s, h. Два s дають z, а h z h це x." },
};

export const WRITE: Topic = {
  id: "write", title: "topicWrite", about: "aboutWrite", story: "storyWrite",
  lesson: LESSON, practice: PRACTICE, challenge: CHALLENGE,
};
