/** Never shows 100% or 0% for an outcome that is not certain. */
export function percent(p: number): string {
  if (p > 1 - 1e-9) return "100%";
  if (p < 1e-9) return "0%";
  if (p >= 0.995) return ">99%";
  if (p < 0.005) return "<1%";
  return `${Math.round(p * 100)}%`;
}

// Rounding noise must not print as "−0.00".
export const signed = (x: number) => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace("-", "−");
