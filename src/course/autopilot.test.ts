import { describe, expect, it } from "vitest";
import { ZERO, bloch, probabilityOfZero } from "../sim/qubit";
import {
  FLIGHTS, MAX_GATES, addGate, clear, flightPath, fly, ketOf, launch, newPilot, nextFlight, outcomeOf, predict, undo, won,
  KET_NAMES, KETS, probeOf, retry, type AutoGate, type Ket, type Pilot,
} from "./autopilot";

const programs = (length: number): AutoGate[][] =>
  length === 0 ? [[]] : programs(length - 1).flatMap((p) => [[...p, "h" as const], [...p, "s" as const]]);
const ALL = Array.from({ length: MAX_GATES }, (_, i) => programs(i + 1)).flat();
const gates = (names: string) => [...names] as AutoGate[];
const build = (pilot: Pilot, names: string) => gates(names).reduce(addGate, clear(pilot));
/** The right prediction for the built program. */
const truth = (pilot: Pilot) => ketOf(fly(KETS[probeOf(pilot)], pilot.program));
/** Builds the program and predicts correctly. */
const ready = (pilot: Pilot, names: string) => {
  const built = build(pilot, names);
  return predict(built, truth(built));
};
const never = () => { throw new Error("no randomness here"); };

describe("flights", () => {
  it("can all be flown with at most four gates", () => {
    FLIGHTS.forEach((_, flight) => expect(ALL.some((p) => outcomeOf(flight, p) === "landed"), `${flight}`).toBe(true));
    expect(["sh", "ssh", "hssh", "sssh"].map((p, i) => outcomeOf(i, gates(p)))).toEqual(Array(4).fill("landed"));
  });

  it("needs all four gates on flight 3, and that program does not sort", () => {
    const solving = ALL.filter((p) => outcomeOf(2, p) === "landed");
    expect(solving.every((p) => p.length === 4)).toBe(true);
    expect(solving).toContainEqual(gates("hssh"));
    for (const p of solving) expect(outcomeOf(3, p)).not.toBe("landed");
  });

  it("needs H and S both to be right on the sorter", () => {
    expect(outcomeOf(1, gates("h"))).toBe("far-end");
    expect(outcomeOf(3, gates("sh"))).toBe("reversed");
    expect(outcomeOf(3, gates("h"))).toBe("equator");
    for (const p of ALL) expect(outcomeOf(3, p)).not.toBe("far-end");
  });

  it("gives feedback that is true", () => {
    FLIGHTS.forEach((starts, flight) => {
      for (const p of ALL) {
        const outcome = outcomeOf(flight, p);
        const zeros = starts.map((s) => probabilityOfZero(fly(s, p)));
        if (outcome === "equator") for (const z of zeros) expect(z).toBeCloseTo(0.5, 9);
        // Without an H the UI does not speak of "the last H": the arrow then never left |1⟩.
        if (outcome === "far-end" && !p.includes("h")) expect(ketOf(fly(starts[0]!, p))).toBe("|1⟩");
      }
    });
    // "H swaps |+⟩ with |0⟩."
    expect(ketOf(fly([[Math.SQRT1_2, 0], [Math.SQRT1_2, 0]], ["h"]))).toBe("|0⟩");
    expect(ketOf(fly(ZERO, ["h"]))).toBe("|+⟩");
  });

  it("draws one path from start to end that fits in the sphere's trail", () => {
    const points = flightPath(FLIGHTS[2]![0]!, gates("hssh"));
    expect(points.length).toBeLessThanOrEqual(64);
    expect(points[0]).toEqual(bloch(FLIGHTS[2]![0]!));
    expect(points[points.length - 1]![2]).toBeCloseTo(1, 9);
  });
});

describe("the prediction", () => {
  it("is not about the goal: for a program that lands, the answer lies on the equator", () => {
    FLIGHTS.forEach((_, flight) => {
      for (let turn = 0; turn < 4; turn++) {
        const at = { ...newPilot(), flight, turn };
        const answers = new Set(ALL.filter((p) => outcomeOf(flight, p) === "landed").map((p) => truth({ ...at, program: p })));
        for (const answer of answers) expect(["|+⟩", "|−⟩", "|+i⟩", "|−i⟩"]).toContain(answer);
      }
      const first = FLIGHTS[flight]![0]!;
      for (let turn = 0; turn < 4; turn++) expect(probeOf({ ...newPilot(), flight, turn })).not.toBe(ketOf(first));
    });
  });
});

describe("game", () => {
  it("edits a program of at most four gates", () => {
    const full = build(newPilot(), "hhhh");
    expect(addGate(full, "s")).toBe(full);
    expect(undo(full).program).toHaveLength(3);
    expect(clear(full).program).toHaveLength(0);
    const empty = newPilot();
    expect(undo(empty)).toBe(empty);
    expect(launch(empty, never)).toBe(empty);
  });

  it("needs a prediction before the launch", () => {
    const built = build(newPilot(), "sh");
    expect(launch(built, never)).toBe(built);
    const guessed = predict(built, "|0⟩");
    expect(addGate(guessed, "s").guess).toBeNull();
  });

  it("counts a flight only if it lands and the prediction was right", () => {
    // Flight 1 first asks about |0⟩, which "sh" takes to |+⟩ and "h" takes to |+⟩ too.
    const flown = (names: string, guess: Ket) => launch(predict(build(newPilot(), names), guess), never);
    expect(flown("sh", "|+⟩").launch).toEqual({ outcome: "landed", predicted: true });
    expect(flown("sh", "|1⟩").launch).toEqual({ outcome: "landed", predicted: false });
    expect(flown("h", "|+⟩").launch).toEqual({ outcome: "equator", predicted: true });
    expect(flown("h", "|0⟩").launch).toEqual({ outcome: "equator", predicted: false });
    for (const miss of [flown("sh", "|1⟩"), flown("h", "|+⟩")]) {
      expect(nextFlight(miss)).toBe(miss);
      expect(launch(miss, never)).toBe(miss);
      expect(predict(miss, "|0⟩")).toBe(miss);
      expect(addGate(miss, "s").launch).toBeNull();
      expect(probeOf(retry(miss))).not.toBe(probeOf(miss));
      expect(retry(miss)).toMatchObject({ program: miss.program, guess: null, launch: null });
    }
    const hit = flown("sh", "|+⟩");
    expect(retry(hit)).toBe(hit);
    for (const ket of KET_NAMES) expect(predict(hit, ket)).toBe(hit);
    expect(addGate(hit, "s")).toBe(hit);
    expect(undo(hit)).toBe(hit);
    expect(nextFlight(hit)).toEqual({ ...newPilot(), flight: 1, turn: 1 });
  });

  it("is won after four counted flights and then starts over", () => {
    let pilot = newPilot();
    for (const program of ["sh", "ssh", "hssh"]) pilot = nextFlight(launch(ready(pilot, program), never));
    expect(pilot.flight).toBe(3);
    for (const [draw, which] of [[0.1, 0], [0.9, 1]] as const) {
      const done = launch(ready(pilot, "sssh"), () => draw);
      expect(done.launch).toEqual({ outcome: "landed", predicted: true, mystery: { which, bit: which } });
      expect(won(done)).toBe(true);
      expect(nextFlight(done)).toEqual(newPilot());
    }
    // A right prediction does not save a program that does not sort.
    const wrong = launch(ready(pilot, "sh"), () => 0.9);
    expect(wrong.launch).toEqual({ outcome: "reversed", predicted: true, mystery: { which: 1, bit: 0 } });
    expect(won(wrong)).toBe(false);
  });
});
