// One qubit with mid-circuit measurement and one classical bit.
import { apply, measure, probabilityOfZero, type Gate, type Rng, type State, ZERO, ONE } from "../sim/qubit";

/** A gate may be applied only when the last measured bit equals `onlyIf`. The bit starts at 0. */
export type Instruction = { gate: Gate; onlyIf?: 0 | 1 } | "measure";

export type Run = { state: State; bit: 0 | 1 };

export function step(run: Run, instruction: Instruction, rng: Rng): Run {
  if (instruction === "measure") {
    const { result, after } = measure(run.state, rng);
    return { state: after, bit: result };
  }
  const skip = instruction.onlyIf !== undefined && instruction.onlyIf !== run.bit;
  return skip ? run : { ...run, state: apply(run.state, instruction.gate) };
}

/** Exact chance that the last measurement gives 0: every branch is followed with its weight. */
export function chanceOfFinalZero(start: State, instructions: readonly Instruction[]) {
  let branches: (Run & { weight: number })[] = [{ state: start, bit: 0, weight: 1 }];
  for (const instruction of instructions) {
    branches = branches.flatMap((b) => {
      if (instruction !== "measure") return [{ ...step(b, instruction, Math.random), weight: b.weight }];
      const zero = probabilityOfZero(b.state);
      return [
        { state: ZERO, bit: 0 as const, weight: b.weight * zero },
        { state: ONE, bit: 1 as const, weight: b.weight * (1 - zero) },
      ].filter((next) => next.weight > 1e-12);
    });
  }
  return branches.reduce((sum, b) => sum + (b.bit === 0 ? b.weight : 0), 0);
}
