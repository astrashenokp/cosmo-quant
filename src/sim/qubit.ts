// One-qubit simulator. No DOM, no rendering, no Math.random: randomness is passed in.
// Angles are in degrees. |0> is +z, |+> is +x, |+i> is +y.

export type Complex = readonly [re: number, im: number];
export type State = readonly [zero: Complex, one: Complex];
export type Vec3 = readonly [x: number, y: number, z: number];

export type Gate =
  | { name: "x" | "y" | "z" | "h" | "s" }
  | { name: "rx" | "ry" | "rz" | "p"; angle: number };

export type Rng = () => number;

const rad = (deg: number) => (deg * Math.PI) / 180;
const add = (a: Complex, b: Complex): Complex => [a[0] + b[0], a[1] + b[1]];
const mul = (a: Complex, b: Complex): Complex => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const abs2 = (a: Complex) => a[0] * a[0] + a[1] * a[1];
const cis = (deg: number): Complex => [Math.cos(rad(deg)), Math.sin(rad(deg))];

export const ZERO: State = [[1, 0], [0, 0]];
export const ONE: State = [[0, 0], [1, 0]];

type Matrix = [Complex, Complex, Complex, Complex];

function matrix(gate: Gate): Matrix {
  const r = Math.SQRT1_2;
  switch (gate.name) {
    case "x": return [[0, 0], [1, 0], [1, 0], [0, 0]];
    case "y": return [[0, 0], [0, -1], [0, 1], [0, 0]];
    case "z": return [[1, 0], [0, 0], [0, 0], [-1, 0]];
    case "h": return [[r, 0], [r, 0], [r, 0], [-r, 0]];
    case "s": return [[1, 0], [0, 0], [0, 0], [0, 1]];
    case "p": return [[1, 0], [0, 0], [0, 0], cis(gate.angle)];
    case "rz": return [cis(-gate.angle / 2), [0, 0], [0, 0], cis(gate.angle / 2)];
    case "rx": {
      const c = Math.cos(rad(gate.angle / 2)), s = Math.sin(rad(gate.angle / 2));
      return [[c, 0], [0, -s], [0, -s], [c, 0]];
    }
    case "ry": {
      const c = Math.cos(rad(gate.angle / 2)), s = Math.sin(rad(gate.angle / 2));
      return [[c, 0], [-s, 0], [s, 0], [c, 0]];
    }
  }
}

export function apply([a, b]: State, gate: Gate): State {
  const [m00, m01, m10, m11] = matrix(gate);
  return [add(mul(m00, a), mul(m01, b)), add(mul(m10, a), mul(m11, b))];
}

export const run = (gates: readonly Gate[], start: State = ZERO): State => gates.reduce(apply, start);

/** cos(theta/2)|0> + e^(i phi) sin(theta/2)|1> */
export const fromAngles = (theta: number, phi: number): State => {
  const s = Math.sin(rad(theta / 2));
  const [c, d] = cis(phi);
  return [[Math.cos(rad(theta / 2)), 0], [s * c, s * d]];
};

export function bloch([a, b]: State): Vec3 {
  // conj(a) * b
  const re = a[0] * b[0] + a[1] * b[1];
  const im = a[0] * b[1] - a[1] * b[0];
  return [2 * re, 2 * im, abs2(a) - abs2(b)];
}

/** Polar angle from |0> and azimuth from |+>. Azimuth is null at the poles. */
export function angles([x, y, z]: Vec3): { theta: number; phi: number | null } {
  const theta = (Math.atan2(Math.hypot(x, y), z) * 180) / Math.PI;
  const atPole = Math.hypot(x, y) < 1e-9;
  return { theta, phi: atPole ? null : ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360 };
}

export const probabilityOfZero = ([a]: State) => Math.min(1, Math.max(0, abs2(a)));

/** One shot: the result and the state left behind. */
export function measure(state: State, rng: Rng): { result: 0 | 1; after: State } {
  const result = rng() < probabilityOfZero(state) ? 0 : 1;
  return { result, after: result === 0 ? ZERO : ONE };
}

/** How many of `shots` fresh preparations give 0. */
export function countZeros(state: State, shots: number, rng: Rng): number {
  let zeros = 0;
  for (let i = 0; i < shots; i++) if (measure(state, rng).result === 0) zeros++;
  return zeros;
}

/** The turn a gate makes on the Bloch sphere: a unit axis and an angle. */
export function rotationOf(gate: Gate): { axis: Vec3; angle: number } {
  const r = Math.SQRT1_2;
  switch (gate.name) {
    case "x": return { axis: [1, 0, 0], angle: 180 };
    case "y": return { axis: [0, 1, 0], angle: 180 };
    case "z": return { axis: [0, 0, 1], angle: 180 };
    case "h": return { axis: [r, 0, r], angle: 180 };
    case "s": return { axis: [0, 0, 1], angle: 90 };
    case "p":
    case "rz": return { axis: [0, 0, 1], angle: gate.angle };
    case "rx": return { axis: [1, 0, 0], angle: gate.angle };
    case "ry": return { axis: [0, 1, 0], angle: gate.angle };
  }
}

/** Rodrigues' rotation of v about a unit axis. */
export function rotate(v: Vec3, axis: Vec3, angle: number): Vec3 {
  const c = Math.cos(rad(angle)), s = Math.sin(rad(angle));
  const [x, y, z] = v;
  const [u, w, t] = axis;
  const dot = (u * x + w * y + t * z) * (1 - c);
  return [
    x * c + (w * z - t * y) * s + u * dot,
    y * c + (t * x - u * z) * s + w * dot,
    z * c + (u * y - w * x) * s + t * dot,
  ];
}

/** Points the arrow passes through while a gate acts, ending on the result. */
export function path(from: State, gate: Gate, steps = 48): Vec3[] {
  const start = bloch(from);
  const { axis, angle } = rotationOf(gate);
  return Array.from({ length: steps + 1 }, (_, i) => rotate(start, axis, (angle * i) / steps));
}
