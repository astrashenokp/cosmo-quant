import type { Pair } from "../sim/pair";
import { chances } from "../sim/pair";
import { percent, signed } from "./format";
import { t, type Lang } from "./strings";

export const LABELS = ["00", "01", "10", "11"] as const;
const ZERO_LINE = 72, FULL = 52;

/**
 * Four signed bars, up is plus and down is minus. Only real amplitudes: the gates of these topics make no others.
 * A minus is told by direction, by the sign in the number and by a hollow bar, never by colour alone.
 */
export function AmplitudeBars({ lang, pair, title }: { lang: Lang; pair: Pair; title?: string }) {
  const odds = chances(pair);
  const spoken = LABELS.map((label, i) => t(lang, "barSpoken", { k: label, a: signed(pair[i]![0]), p: percent(odds[i]!) })).join(" ");
  return (
    <figure class="amps">
      {title && <figcaption class="help">{title}</figcaption>}
      <svg viewBox="0 0 320 172" aria-hidden="true">
        {LABELS.map((label, i) => {
          const a = pair[i]![0];
          const height = Math.abs(a) * FULL;
          const mid = 40 + i * 80;
          return (
            <g key={label}>
              {height > 0.5 && (
                <rect class={a < 0 ? "minus" : undefined} x={mid - 22} width="44" y={a < 0 ? ZERO_LINE : ZERO_LINE - height} height={height} />
              )}
              <text x={mid} y="143">|{label}⟩</text>
              <text x={mid} y="157">{signed(a)}</text>
              <text x={mid} y="170">{percent(odds[i]!)}</text>
            </g>
          );
        })}
        <line x1="4" x2="316" y1={ZERO_LINE} y2={ZERO_LINE} />
      </svg>
      <p class="sr-only">{spoken}</p>
    </figure>
  );
}
