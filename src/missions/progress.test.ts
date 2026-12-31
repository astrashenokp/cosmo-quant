import { expect, it } from "vitest";
import { fresh, parseProgress } from "./progress";

it("restores valid progress", () => {
  const saved = { mission: 1, step: 2, misses: { "gates/x": 3 }, done: ["height"] };
  expect(parseProgress(JSON.stringify(saved))).toEqual(saved);
});

it.each([null, "", "nonsense", "null", "[]", '{"mission":9,"step":0}', '{"mission":0,"step":-1}', '{"mission":"0","step":0}'])(
  "starts over for %s", (text) => expect(parseProgress(text)).toEqual(fresh()));

it("remembers a pending step back, but not before the first question", () => {
  expect(parseProgress('{"mission":2,"step":3,"back":true}').back).toBe(true);
  expect(parseProgress('{"mission":2,"step":0,"back":true}').back).toBeUndefined();
});

it("drops unknown or malformed entries", () => {
  const p = parseProgress('{"mission":0,"step":0,"misses":{"a":"x"},"done":["<b>","phase"]}');
  expect(p.misses).toEqual({});
  expect(p.done).toEqual(["phase"]);
});
