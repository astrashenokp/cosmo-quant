import type { Vec3 } from "../sim/qubit";

/** Everything the sphere should draw. A new `path` array makes the arrow move along it. */
export type Scene = {
  path: Vec3[];
  trail?: boolean;
  /** Blind mode: the real arrow is not drawn. */
  hidden?: boolean;
  /** The player's guess. */
  ghost?: Vec3 | null;
  /** Rotation axis of the gate being asked about. */
  axis?: Vec3 | null;
};

export type Tally = { zeros: number };
