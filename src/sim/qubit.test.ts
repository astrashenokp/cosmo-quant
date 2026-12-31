import { describe, expect, it } from "vitest";
import {
  ONE, ZERO, angles, apply, bloch, countZeros, fromAngles, measure, path,
  probabilityOfZero, run, type Gate, type State, type Vec3,
} from "./qubit";

const close = (a: Vec3, b: Vec3) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i]!, 9));
const norm = ([a, b]: State) => a[0] ** 2 + a[1] ** 2 + b[0] ** 2 + b[1] ** 2;

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const gates: Gate[] = [
  { name: "x" }, { name: "y" }, { name: "z" }, { name: "h" }, { name: "s" },
  { name: "rx", angle: 37 }, { name: "ry", angle: -112 }, { name: "rz", angle: 250 }, { name: "p", angle: 61 },
];

describe("states", () => {
  it("places the named states on the sphere", () => {
    close(bloch(ZERO), [0, 0, 1]);
    close(bloch(ONE), [0, 0, -1]);
    close(bloch(run([{ name: "h" }])), [1, 0, 0]);
    close(bloch(run([{ name: "h" }, { name: "s" }])), [0, 1, 0]);
  });

  it("gives 75% zeros at 60 degrees from |0> (half angle)", () => {
    expect(probabilityOfZero(fromAngles(60, 0))).toBeCloseTo(0.75, 12);
  });

  it("reports no azimuth at the poles", () => {
    expect(angles(bloch(ZERO)).phi).toBeNull();
    expect(angles(bloch(fromAngles(90, 270))).phi).toBeCloseTo(270, 9);
  });
});

describe("gates", () => {
  it.each(gates)("$name keeps the norm and matches its rotation on the sphere", (gate) => {
    for (const [theta, phi] of [[0, 0], [60, 0], [90, 90], [123, 217], [180, 0]] as const) {
      const before = fromAngles(theta, phi);
      const after = apply(before, gate);
      expect(norm(after)).toBeCloseTo(1, 12);
      close(path(before, gate).at(-1)!, bloch(after));
    }
  });

  it("H twice returns to the start", () => {
    close(bloch(run([{ name: "h" }, { name: "h" }])), [0, 0, 1]);
  });

  it("relative phase changes the state but not the up/down odds", () => {
    const plus = run([{ name: "h" }]);
    const minus = apply(plus, { name: "p", angle: 180 });
    expect(probabilityOfZero(minus)).toBeCloseTo(probabilityOfZero(plus), 12);
    close(bloch(minus), [-1, 0, 0]);
    expect(probabilityOfZero(apply(minus, { name: "h" }))).toBeCloseTo(0, 12);
  });
});

describe("measurement", () => {
  it("leaves the qubit in the state it reported", () => {
    const { result, after } = measure(run([{ name: "h" }]), () => 0.9);
    expect(result).toBe(1);
    expect(after).toEqual(ONE);
  });

  it("is certain at the poles", () => {
    expect(countZeros(ZERO, 100, seeded(1))).toBe(100);
    expect(countZeros(ONE, 100, seeded(1))).toBe(0);
  });

  it("samples close to the exact odds", () => {
    expect(countZeros(fromAngles(60, 0), 10_000, seeded(42)) / 10_000).toBeCloseTo(0.75, 1);
  });
});
