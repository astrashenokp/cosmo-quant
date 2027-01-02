import { describe, expect, it } from "vitest";
import { PUZZLES, SCREENS, endsOf, flight, isRight, parseFirst } from "./puzzles";

const byId = (id: string) => PUZZLES.find((p) => p.id === id)!;

describe("puzzles", () => {
  it("end where the plan says", () => {
    expect(Object.fromEntries(PUZZLES.map((p) => [p.id, endsOf(p)]))).toEqual({
      hh: ["|0⟩"], hzh: ["|1⟩"], hxh: ["|0⟩"], hmh: ["|+⟩", "|−⟩"], hsh: ["|−i⟩"], hsssh: ["|+i⟩"], hshs: ["|+⟩"],
    });
  });

  it("hide the sphere only on the last two screens", () => {
    expect(SCREENS.map((screen) => !!screen.hidden)).toEqual([false, false, false, false, true, true]);
  });

  it("count an answer only when it names every end and nothing else", () => {
    const measured = byId("hmh");
    expect(isRight(measured, ["|−⟩", "|+⟩"])).toBe(true);
    expect(isRight(measured, ["|+⟩"])).toBe(false);
    expect(isRight(measured, ["|+⟩", "|−⟩", "|0⟩"])).toBe(false);
    expect(isRight(byId("hh"), [])).toBe(false);
  });

  it("fly to one of their ends in a line that fits the sphere's trail", () => {
    for (const puzzle of PUZZLES)
      for (const draw of [0.1, 0.9]) {
        const { points, end } = flight(puzzle, () => draw);
        expect(endsOf(puzzle)).toContain(end);
        expect(points.length, puzzle.id).toBeLessThanOrEqual(64);
      }
    expect(flight(byId("hmh"), () => 0.1).end).not.toBe(flight(byId("hmh"), () => 0.9).end);
  });

  it("read back only known puzzles with a true or false", () => {
    expect(parseFirst('{"hh":true,"hzh":"yes","nope":false}')).toEqual({ hh: true });
    for (const text of [null, "", "3", "null", "{"]) expect(parseFirst(text)).toEqual({});
  });
});
