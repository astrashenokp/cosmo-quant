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

/** An amplitude as text: "0.60", "−0.71i" or "0.50 + 0.50i". */
export function amplitude([re, im]: readonly [re: number, im: number]): string {
  if (Math.abs(im) < 0.005) return signed(re);
  const imaginary = `${signed(Math.abs(im))}i`;
  if (Math.abs(re) < 0.005) return im < 0 ? `−${imaginary}` : imaginary;
  return `${signed(re)} ${im < 0 ? "−" : "+"} ${imaginary}`;
}
