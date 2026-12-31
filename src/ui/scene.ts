import type { Vec3 } from "../sim/qubit";

/** What the sphere should draw. A new `path` array makes the arrow move along it. */
export type Scene = { path: Vec3[]; trail?: boolean };
