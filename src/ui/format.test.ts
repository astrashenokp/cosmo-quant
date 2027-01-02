import { expect, it } from "vitest";
import { fromAngles, probabilityOfZero } from "../sim/qubit";
import { amplitude, percent } from "./format";

it("keeps 100% and 0% for certain outcomes only", () => {
  expect(percent(1)).toBe("100%");
  expect(percent(0)).toBe("0%");
  expect(percent(probabilityOfZero(fromAngles(8, 0)))).toBe(">99%");
  expect(percent(probabilityOfZero(fromAngles(175, 0)))).toBe("<1%");
  expect(percent(probabilityOfZero(fromAngles(60, 0)))).toBe("75%");
});

it("writes real, imaginary and mixed amplitudes", () => {
  expect(amplitude([0.6, 0])).toBe("0.60");
  expect(amplitude([-0.6, 1e-17])).toBe("−0.60");
  expect(amplitude([0, 0.8])).toBe("0.80i");
  expect(amplitude([1e-17, -0.8])).toBe("−0.80i");
  expect(amplitude([0.5, 0.5])).toBe("0.50 + 0.50i");
  expect(amplitude([-0.5, -0.5])).toBe("−0.50 − 0.50i");
});
