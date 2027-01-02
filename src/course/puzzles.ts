// "Can you picture it?": read a few gates, say where the arrow ends, then watch it fly. Pure rules, no UI.
// Answers are never typed in: they are computed from the circuit.
import { ONE, ZERO, apply, bloch, path, type Rng, type State, type Vec3 } from "../sim/qubit";
import { KET_NAMES, KETS, ketOf, type Ket } from "./autopilot";
import { step, type Instruction, type Run } from "./circuit";
import type { Text } from "./task";

export type Puzzle = { id: string; circuit: readonly Instruction[] };
export type Screen = {
  puzzles: readonly Puzzle[];
  /** The sphere stays hidden until the answer is given. */
  hidden?: true;
  /** Shown after answering. */
  note: Text;
};

const h = { gate: { name: "h" } } as const;
const x = { gate: { name: "x" } } as const;
const z = { gate: { name: "z" } } as const;
const s = { gate: { name: "s" } } as const;

export const SCREENS: readonly Screen[] = [
  {
    puzzles: [{ id: "hh", circuit: [h, h] }, { id: "hzh", circuit: [h, z, h] }],
    note: {
      en: "H twice brings the arrow back to |0⟩. Z alone does not change the chances of 0 and 1, but it swings |+⟩ to |−⟩, and the second H turns that into |1⟩.",
      uk: "Два H повертають стрілку в |0⟩. Z сам не змінює ймовірностей 0 і 1, але переводить |+⟩ у |−⟩, а другий H переводить |−⟩ у |1⟩.",
    },
  },
  {
    puzzles: [{ id: "hxh", circuit: [h, x, h] }],
    note: {
      en: "X turns around the axis through |+⟩, so an arrow at |+⟩ does not move. The second H brings it back to |0⟩.",
      uk: "X обертає навколо осі, що проходить через |+⟩, тому стрілка в |+⟩ не рухається. Другий H повертає її в |0⟩.",
    },
  },
  {
    puzzles: [{ id: "hmh", circuit: [h, "measure", h] }],
    note: {
      en: "Here the arrow is on the equator, so measuring drops it to |0⟩ or |1⟩, half of the time each. The last H then gives |+⟩ or |−⟩. Without the measurement you would always get |0⟩.",
      uk: "Тут стрілка на екваторі, тому вимірювання кидає її в |0⟩ або |1⟩ з однаковими ймовірностями. Тоді останній H дає |+⟩ або |−⟩. Без вимірювання завжди було б |0⟩.",
    },
  },
  {
    puzzles: [{ id: "hsh", circuit: [h, s, h] }],
    note: {
      en: "S moves |+⟩ a quarter turn to |+i⟩, and H takes |+i⟩ to |−i⟩.",
      uk: "S повертає |+⟩ на чверть оберту в |+i⟩, а H переводить |+i⟩ у |−i⟩.",
    },
  },
  {
    puzzles: [{ id: "hsssh", circuit: [h, s, s, s, h] }],
    hidden: true,
    note: {
      en: "Three quarter turns take |+⟩ to |−i⟩, and H takes |−i⟩ to |+i⟩.",
      uk: "Три чверті оберту переводять |+⟩ у |−i⟩, а H переводить |−i⟩ у |+i⟩.",
    },
  },
  {
    puzzles: [{ id: "hshs", circuit: [h, s, h, s] }],
    hidden: true,
    note: {
      en: "H gives |+⟩, S gives |+i⟩, H gives |−i⟩, and the last S brings |−i⟩ to |+⟩.",
      uk: "H дає |+⟩, S дає |+i⟩, H дає |−i⟩, а останній S переводить |−i⟩ у |+⟩.",
    },
  },
];

export const PUZZLES = SCREENS.flatMap((screen) => screen.puzzles);

/** Every point the circuit can end on, from |0⟩, in the order of `KET_NAMES`. */
export function endsOf({ circuit }: Puzzle): Ket[] {
  let states: State[] = [ZERO];
  for (const instruction of circuit) {
    states = states.flatMap((state) => {
      // After measuring, either result; a result with no chance is left out.
      if (instruction === "measure") {
        const at = bloch(state)[2];
        return [...(at > -1 + 1e-9 ? [ZERO] : []), ...(at < 1 - 1e-9 ? [ONE] : [])];
      }
      return [apply(state, instruction.gate)];
    });
  }
  const ends = new Set(states.map(ketOf));
  return KET_NAMES.filter((name) => ends.has(name));
}

export const isRight = (puzzle: Puzzle, picked: readonly Ket[]) => {
  const ends = endsOf(puzzle);
  return picked.length === ends.length && ends.every((ket) => picked.includes(ket));
};

/** One flight of the circuit as a line on the sphere, and where it arrived. Short enough for the trail. */
export function flight({ circuit }: Puzzle, rng: Rng): { points: Vec3[]; end: Ket } {
  let run: Run = { state: ZERO, bit: 0 };
  const points: Vec3[] = [bloch(KETS["|0⟩"])];
  for (const instruction of circuit) {
    const next = step(run, instruction, rng);
    if (instruction === "measure") points.push(bloch(next.state));
    else points.push(...path(run.state, instruction.gate, 10));
    run = next;
  }
  return { points, end: ketOf(run.state) };
}

/** The first answer to each puzzle: was it right? */
export type FirstAnswers = Readonly<Partial<Record<string, boolean>>>;

/** From storage; anything unexpected is dropped. */
export function parseFirst(text: string | null): FirstAnswers {
  try {
    const saved: unknown = JSON.parse(text ?? "");
    if (!saved || typeof saved !== "object") return {};
    return Object.fromEntries(PUZZLES.flatMap(({ id }) => {
      const value = (saved as Record<string, unknown>)[id];
      return typeof value === "boolean" ? [[id, value]] : [];
    }));
  } catch {
    return {};
  }
}
