import { useEffect, useRef } from "preact/hooks";

const PER_ROW = 10;

/** Every shot is a dot that drops into the pile for 0 or for 1. */
export function Bars({ zeros, shots }: { zeros: number; shots: number }) {
  const rows = Math.ceil(shots / PER_ROW);
  const floor = rows * 8 + 4;
  // The piles appear below the button, often off screen.
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => svg.current?.scrollIntoView({ block: "nearest" }), []);
  return (
    <svg ref={svg} class="piles" viewBox={`0 0 200 ${floor + 16}`} role="img" aria-label={`0: ${zeros}, 1: ${shots - zeros}`}>
      {[zeros, shots - zeros].map((count, bit) => (
        <g key={bit}>
          {Array.from({ length: count }, (_, i) => (
            <circle key={i} r="3" cx={14 + bit * 100 + (i % PER_ROW) * 8} cy={floor - 4 - Math.floor(i / PER_ROW) * 8}
              style={{ animationDelay: `${i * 6}ms` }} />
          ))}
          <line x1={8 + bit * 100} x2={92 + bit * 100} y1={floor} y2={floor} />
          <text x={50 + bit * 100} y={floor + 13}>{bit}: {count}</text>
        </g>
      ))}
    </svg>
  );
}
