import { expect, it } from "vitest";

const sources = import.meta.glob(["./**/*.{ts,tsx}", "!./**/*.test.ts"], {
  query: "?raw", import: "default", eager: true,
}) as Record<string, string>;

// docs/SECURITY.md, section 3.
it("never turns a string into HTML or code", () => {
  expect(Object.keys(sources).length).toBeGreaterThan(4);
  for (const [file, code] of Object.entries(sources))
    expect(code, file).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|\beval\(|new Function/);
});
