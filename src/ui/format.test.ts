import { expect, it } from "vitest";
import { fromAngles, probabilityOfZero } from "../sim/qubit";
import { percent } from "./format";

it("keeps 100% and 0% for certain outcomes only", () => {
  expect(percent(1)).toBe("100%");
  expect(percent(0)).toBe("0%");
  expect(percent(probabilityOfZero(fromAngles(8, 0)))).toBe(">99%");
  expect(percent(probabilityOfZero(fromAngles(175, 0)))).toBe("<1%");
  expect(percent(probabilityOfZero(fromAngles(60, 0)))).toBe("75%");
});
