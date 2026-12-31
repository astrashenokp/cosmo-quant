import type { Complex } from "../sim/qubit";

/** A part of the state: circle size is its magnitude, the hand is its phase. */
export function Dial({ name, value: [re, im] }: { name: string; value: Complex }) {
  const size = Math.hypot(re, im);
  const phase = Math.atan2(im, re);
  const r = 26 * size;
  return (
    <figure class="dial">
      <svg viewBox="-30 -30 60 60" aria-hidden="true">
        <circle r="26" class="dial-ring" />
        {size > 1e-9 && (
          <>
            <circle r={r} class="dial-fill" />
            <line x2={r * Math.cos(phase)} y2={-r * Math.sin(phase)} class="dial-hand" />
          </>
        )}
      </svg>
      <figcaption>
        {name} · {size.toFixed(2)}
        {size > 1e-9 && ` · ${Math.round(((phase * 180) / Math.PI + 360) % 360) % 360}°`}
      </figcaption>
    </figure>
  );
}
