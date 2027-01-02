// Shared by all topics. Answers of numeric tasks are never typed in: they are computed.
import type { Op, Pair } from "../sim/pair";
import { probabilityOfZero, type Gate, type State } from "../sim/qubit";
import { chanceOfFinalZero, type Instruction } from "./circuit";

export type Text = { en: string; uk: string };

/** A state with real amplitudes a|0> + b|1>. */
export const real = (a: number, b: number): State => [[a, 0], [b, 0]];

/** Two qubits with real amplitudes, in the order 00, 01, 10, 11. */
export const realPair = (a: number, b: number, c: number, d: number): Pair => [[a, 0], [b, 0], [c, 0], [d, 0]];

const BY = { licence: "CC BY 4.0", licenceUrl: "https://creativecommons.org/licenses/by/4.0/" };

export type Source = { book: string; author: string; url: string; licence: string; licenceUrl: string };

export const QWORLD: Source = {
  book: "QWorld Bronze-Qiskit",
  author: "Abuzer Yakaryilmaz",
  url: "https://gitlab.com/qworld/bronze-qiskit",
  ...BY,
};

export const QWORLD_SILVER: Source = {
  book: "QWorld Silver",
  author: "Maksim Dimitrijev, QWorld",
  url: "https://gitlab.com/qworld/silver",
  ...BY,
};

export const QUANTUM_CURIOUS: Source = {
  book: "Quantum Computing for the Quantum Curious (Springer 2021)",
  author: "Hughes, Isaacson, Perry, Sun, Turner",
  url: "https://link.springer.com/book/10.1007/978-3-030-61601-4",
  ...BY,
};

export type LessonStep = {
  title: Text;
  body: Text;
  states: { label: string; state: State }[];
  /** A slider that turns the state instead of fixed choices. */
  turn?: true;
  /** Buttons that apply gates. */
  gates?: readonly (Gate["name"] & ("x" | "z" | "h" | "s"))[];
  /** The step measures between gates, so "100 shots" and the Qiskit view would show another experiment. */
  once?: true;
  /** A strip of qubits sent from Alice to Bob, instead of one qubit. */
  strip?: "compare" | "check";
  /** Two qubits: `prepare` makes the start from 00, `lines` become buttons ("box" and "mirror" are not gates). */
  pair?: { prepare: readonly Op[]; lines: readonly string[]; box?: "deutsch" | "card" };
};

/** Something to watch on the sphere for a multiple-choice task. */
export type Demo = { label: Text; start: State; circuit: readonly Gate[] };

export type Task = {
  id: string;
  /** Where it is in the book, e.g. "One Qubit, task 1". */
  from: string;
  /** Set when the task comes from another book than the rest of its topic. */
  source?: Source;
  ask: Text;
  solution: Text;
} & (
  | { kind: "percent"; state: State; outcome: 0 | 1; amplitude?: number }
  | {
      kind: "count"; start: State; circuit: readonly Instruction[]; outcome: 0 | 1; shots: number;
      /** A recognisable slip with its own hint. */
      slip?: { answer: number; verdict: "forgot-stopped" };
    }
  | {
      kind: "choice"; options: readonly Text[]; correct: number; demos: readonly Demo[];
      /** A hint for each wrong option, null for the right one. */
      why?: readonly (Text | null)[];
    }
  /** The player types a one-qubit program; `answer` is one that works. */
  | {
      kind: "write"; allowed: readonly ("x" | "h" | "z" | "s")[]; maxLines: number;
      tests: readonly { start: State; goal: State }[];
      answer: readonly ("x" | "h" | "z" | "s")[];
    }
  /** The player types a two-qubit program; `answer` is one that works. */
  | {
      kind: "write-pair"; allowed: readonly ("h" | "x" | "z" | "cx")[]; maxLines: number;
      /** The program alone, without the frame, must take every start to its goal. */
      tests: readonly { start: Pair; goal: Pair }[];
      answer: string;
      /** Lines the task runs around the program. The run starts at 00. */
      frame?: { before: readonly Op[]; after: readonly Op[] };
      /** Asked before the run; the simulator says which answer is right. */
      predict: { ask: Text } & (
        | { kind: "results"; before: readonly Op[] }
        | { kind: "chances"; options: readonly { label: Text; chances: readonly number[] }[] }
      );
    }
  /** The game of "Catch the spy"; `solution` is its note on the math. */
  | { kind: "spy-game" }
  /** The game of "Sphere and phase"; `solution` describes the gates. */
  | { kind: "autopilot" }
);

export type PracticeTask = Exclude<Task, { kind: "spy-game" | "autopilot" }>;
/** A task with one answer to check. */
export type QuizTask = Exclude<PracticeTask, { kind: "write" | "write-pair" }>;
export type WriteTask = Extract<Task, { kind: "write" }>;
export type PairWriteTask = Extract<Task, { kind: "write-pair" }>;

export const usesSphere = (task: Task) =>
  task.kind === "percent" || task.kind === "count" || task.kind === "autopilot" || task.kind === "write" ||
  (task.kind === "choice" && task.demos.length > 0);

export type Topic = {
  id: "qubit" | "measurement" | "gates" | "phase" | "spy" | "write" | "two" | "entangle" | "algorithms";
  title: "topicQubit" | "topicMeasurement" | "topicGates" | "topicPhase" | "topicSpy" | "topicWrite" | "topicTwo" | "topicEntangle" | "topicAlgorithms";
  about: "aboutQubit" | "aboutMeasurement" | "aboutGates" | "aboutPhase" | "aboutSpy" | "aboutWrite" | "aboutTwo" | "aboutEntangle" | "aboutAlgorithms";
  story: "storyQubit" | "storyMeasurement" | "storyGates" | "storyPhase" | "storySpy" | "storyWrite" | "storyTwo" | "storyEntangle" | "storyAlgorithms";
  /** A limit of the topic that the player should know, shown under the story. */
  note?: Text;
  /** Missing for a topic whose tasks are our own. */
  source?: Source;
  lesson: readonly LessonStep[];
  practice: readonly PracticeTask[];
  challenge: Task;
};

export function expected(task: Exclude<QuizTask, { kind: "choice" }>) {
  if (task.kind === "percent") {
    const zero = probabilityOfZero(task.state);
    return 100 * (task.outcome === 0 ? zero : 1 - zero);
  }
  const zero = chanceOfFinalZero(task.start, task.circuit);
  return task.shots * (task.outcome === 0 ? zero : 1 - zero);
}

/** Accepts "36", "36%", "33,3" and fractions such as "9/25"; for counts also "1,000" and "1 000". */
export function parseAnswer(text: string, kind: "percent" | "count"): number | null {
  const number = (s: string) => Number(s.replace(",", "."));
  if (kind === "count") {
    const whole = /^\s*(\d{1,3}(?:[ ,]\d{3})+|\d+)\s*$/.exec(text);
    return whole ? Number(whole[1]!.replace(/[ ,]/g, "")) : null;
  }
  const match = /^\s*(\d+(?:[.,]\d+)?)\s*(?:(%)|\/\s*(\d+(?:[.,]\d+)?))?\s*$/.exec(text);
  if (!match) return null;
  const [, top, , bottom] = match;
  if (bottom === undefined) return number(top!);
  return number(bottom) === 0 ? null : (100 * number(top!)) / number(bottom);
}

export type Verdict = "right" | "amplitude" | "other-outcome" | "not-percent" | "forgot-stopped" | "wrong";

export function judge(task: QuizTask, answer: number, withPercentSign = false): Verdict {
  // For a choice the answer is the index of the option.
  if (task.kind === "choice") return answer === task.correct ? "right" : "wrong";
  const want = expected(task);
  // The margin keeps both edges of a tolerance equal despite rounding in the computed value.
  const near = (value: number, gap: number) => Math.abs(answer - value) <= gap + 1e-9;
  if (task.kind === "percent") {
    if (near(want, 0.5)) return "right";
    if (answer <= 1 && !withPercentSign) return "not-percent";
    if (near(100 * Math.abs(task.amplitude ?? 0), 1)) return "amplitude";
    return near(100 - want, 0.5) ? "other-outcome" : "wrong";
  }
  // A certain result has to be exact; a random one may be rounded a little.
  const certain = near(want, 1e-6) ? answer === Math.round(want) : Math.abs(want - task.shots) < 1e-6 && answer === task.shots;
  if (certain) return "right";
  const random = want > 1e-6 && want < task.shots - 1e-6;
  // "About how many": within one run in a hundred.
  if (random && near(want, task.shots / 100)) return "right";
  if (task.slip && near(task.slip.answer, 2)) return task.slip.verdict;
  return near(task.shots - want, 2) ? "other-outcome" : "wrong";
}

