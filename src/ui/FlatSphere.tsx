// The sphere without WebGL: two flat projections. Draws vectors it is given, computes no quantum physics.
import type { Vec3 } from "../sim/qubit";
import { signed } from "./format";
import type { Scene } from "./scene";
import { t, type Lang } from "./strings";

const R = 100;

/** "side": x to the right, z up. "top" (seen from |0⟩): x to the right, y up. SVG's y grows downwards. */
export const project = ([x, y, z]: Vec3, view: "side" | "top"): [number, number] =>
  [x * R || 0, -(view === "side" ? z : y) * R || 0];

// Ket, position on the unit circle in SVG directions.
const VIEWS = [
  { view: "side", caption: "flatSide", axis: "z", kets: [["|0⟩", 0, -1], ["|1⟩", 0, 1], ["|+⟩", 1, 0], ["|−⟩", -1, 0]] },
  { view: "top", caption: "flatTop", axis: "y", kets: [["|+i⟩", 0, -1], ["|−i⟩", 0, 1], ["|+⟩", 1, 0], ["|−⟩", -1, 0]] },
] as const;

export function FlatSphere({ lang, scene }: { lang: Lang; scene: Scene }) {
  const end = scene.path[scene.path.length - 1]!;
  // A zero vector means the state is not to be shown: no arrow.
  const hidden = end.every((v) => v === 0);
  return (
    <div class="flat">
      <p>{t(lang, "noWebgl")}</p>
      <p class="help">{t(lang, "flatHelp")}</p>
      {VIEWS.map(({ view, caption, axis, kets }) => {
        const [x, y] = project(end, view);
        const name = t(lang, caption);
        return (
          <figure key={view}>
            <svg viewBox="-145 -145 290 290" role="img"
              aria-label={hidden ? t(lang, "flatHidden", { view: name }) : t(lang, "flatArrow", { view: name, x: signed(end[0]), axis, v: signed(end[axis === "z" ? 2 : 1]), ket: kets[0][0] })}>
              <circle r={R} class="flat-ring" />
              <line x1={-R} x2={R} class="flat-axis" />
              <line y1={-R} y2={R} class="flat-axis" />
              {kets.map(([ket, kx, ky]) => (
                <text key={ket} x={kx * (R + 22)} y={ky * (R + 22)}>{ket}</text>
              ))}
              {scene.trail && <polyline class="flat-trail" points={scene.path.map((p) => project(p, view).join(",")).join(" ")} />}
              {!hidden && (
                <>
                  <line x2={x} y2={y} class="flat-arrow" />
                  <circle cx={x} cy={y} r="7" class="flat-tip" />
                </>
              )}
            </svg>
            <figcaption>{name}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}
