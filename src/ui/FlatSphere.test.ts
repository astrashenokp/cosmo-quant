import { expect, it } from "vitest";
import { ZERO, bloch, path, type Vec3 } from "../sim/qubit";
import { project } from "./FlatSphere";

it("puts the six named states where their labels are", () => {
  const cases: [Vec3, number[], number[]][] = [
    // Bloch vector, side view, top view (SVG y grows downwards).
    [[0, 0, 1], [0, -100], [0, 0]],
    [[0, 0, -1], [0, 100], [0, 0]],
    [[1, 0, 0], [100, 0], [100, 0]],
    [[-1, 0, 0], [-100, 0], [-100, 0]],
    [[0, 1, 0], [0, 0], [0, -100]],
    [[0, -1, 0], [0, 0], [0, 100]],
  ];
  for (const [v, side, top] of cases) {
    expect(project(v, "side"), `${v}`).toEqual(side);
    expect(project(v, "top"), `${v}`).toEqual(top);
  }
});

it("shows H on |0⟩ ending at |+⟩", () => {
  const points = path(ZERO, { name: "h" });
  const [x, y] = project(points[points.length - 1]!, "side");
  expect(x).toBeCloseTo(100);
  expect(y).toBeCloseTo(0);
  expect(project(points[0]!, "side")).toEqual(project(bloch(ZERO), "side"));
});
