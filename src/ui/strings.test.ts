import { expect, it } from "vitest";
import { strings, t } from "./strings";

const placeholders = (text: string) => [...text.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort();

it("has the same keys and placeholders in both languages", () => {
  expect(Object.keys(strings.uk).sort()).toEqual(Object.keys(strings.en).sort());
  for (const key of Object.keys(strings.en) as (keyof typeof strings.en)[])
    expect(placeholders(strings.uk[key]), key).toEqual(placeholders(strings.en[key]));
});

it("fills placeholders", () => {
  expect(t("en", "tally", { zeros: 75, ones: 25 })).toContain("Zeros: 75, ones: 25");
});
