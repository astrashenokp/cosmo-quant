import { describe, expect, it } from "vitest";
import { angles, bloch } from "../sim/qubit";
import { countResult, expectedZeros, judgeCount, judgePoint, judgeTilt, pointResult, prepared } from "./engine";
import { MISSIONS, type Step } from "./missions";
import { texts, type TextKey } from "./text";

const steps: Step[] = MISSIONS.flatMap((m) => [...m.steps]);

describe("every mission can be completed", () => {
  it.each(steps)("$id", (step) => {
    if (step.kind === "count")
      for (const c of step.cases) expect(judgeCount(c, expectedZeros(c)).ok).toBe(true);
    if (step.kind === "point")
      for (const c of step.cases) expect(judgePoint(c, bloch(pointResult(c))).ok).toBe(true);
    if (step.kind === "tilt")
      for (const c of step.cases)
        expect(Array.from({ length: 181 }, (_, theta) => theta).some((t) => judgeTilt(c.zeros, t))).toBe(true);
  });
});

describe("typical mistakes are recognised", () => {
  const sixty = { start: [60, 0] as const, gates: [] };

  it("computes the answers from the simulator", () => {
    expect(expectedZeros(sixty)).toBe(75);
    expect(angles(bloch(countResult(sixty))).theta).toBeCloseTo(60, 9);
  });

  it.each([[67, "linear"], [87, "amplitude"], [25, "no-half"], [50, "half"], [100, "certain"]] as const)(
    "guess %i is %s", (guess, mistake) => {
      expect(judgeCount(sixty, guess, true)).toMatchObject({ ok: false, mistake });
    });

  it("does not accept turning a tilted arrow upside down", () => {
    const step = steps.find((s) => s.id === "x-side")!;
    if (step.kind !== "point") throw new Error("expected a point step");
    for (const c of step.cases) {
      const [x, y, z] = bloch(prepared(c.start));
      expect(judgePoint(c, [x, y, -z])).toMatchObject({ ok: false, mistake: "mirror" });
    }
  });

  it("rejects the centre of the sphere", () => {
    const step = steps[2]!;
    if (step.kind !== "point") throw new Error("expected a point step");
    expect(judgePoint(step.cases[0]!, [0, 0, 0]).ok).toBe(false);
  });
});

describe("texts", () => {
  it("cover every mission and step in both languages", () => {
    const needed = [
      ...MISSIONS.flatMap((m) => [`${m.id}.title`, `${m.id}.story`]),
      ...steps.flatMap((s) => [`${s.id}.ask`, `${s.id}.i`, `${s.id}.p`, `${s.id}.m`]),
    ];
    for (const lang of ["en", "uk"] as const)
      for (const key of needed) expect(texts[lang][key as TextKey], `${lang} ${key}`).toBeTruthy();
    expect(Object.keys(texts.uk).sort()).toEqual(Object.keys(texts.en).sort());
  });
});
