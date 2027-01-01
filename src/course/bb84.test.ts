import { describe, expect, it } from "vitest";
import { probabilityOfZero, type Rng } from "../sim/qubit";
import {
  MAX_SLIP, MIN_CHECKED, MIN_KEPT, QUBITS, RANDOM_CHECKS, checkBit, checkRandom, compareBases, dealNight, decide, differs, drawSpies, encode, judgeCall,
  kept, newGame, passes, proceed, read, slipChance, strip, won, type Basis, type Bit, type Game, type Qubit,
} from "./bb84";

/** mulberry32: the same numbers on every run. */
const seeded = (seed: number): Rng => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const bits: Bit[] = [0, 1];
const bases: Basis[] = ["01", "pm"];

describe("one qubit", () => {
  it("is certain in the right basis and a coin toss in the other", () => {
    const rng = seeded(1);
    for (const bit of bits) for (const basis of bases) {
      for (let i = 0; i < 50; i++) expect(read(encode(bit, basis), basis, rng).bit).toBe(bit);
      const other = basis === "01" ? "pm" : "01";
      let ones = 0;
      for (let i = 0; i < 4000; i++) ones += read(encode(bit, basis), other, rng).bit;
      expect(ones / 4000).toBeCloseTo(0.5, 1);
    }
  });

  it("leaves a spy with the state that matches her answer", () => {
    const rng = seeded(2);
    const { bit, after } = read(encode(0, "01"), "pm", rng);
    expect(probabilityOfZero(after)).toBeCloseTo(0.5, 9);
    expect(read(after, "pm", rng).bit).toBe(bit);
  });
});

describe("statistics", () => {
  const share = (qubits: Qubit[]) => {
    const matching = kept(qubits);
    return { kept: matching.length / qubits.length, wrong: matching.filter((i) => differs(qubits[i]!)).length / matching.length };
  };

  it("keeps about half and never differs on a clean line", () => {
    const s = share(strip(20000, false, seeded(3)));
    expect(s.kept).toBeCloseTo(0.5, 1);
    expect(s.wrong).toBe(0);
  });

  it("differs on about a quarter of the kept bits with a spy", () => {
    const s = share(strip(20000, true, seeded(4)));
    expect(s.kept).toBeCloseTo(0.5, 1);
    expect(s.wrong).toBeCloseTo(0.25, 1);
  });

  it("meets the target with the fewest checked bits", () => {
    expect(100 * slipChance(1)).toBe(75);
    expect(slipChance(MIN_CHECKED)).toBeLessThan(MAX_SLIP);
    expect(slipChance(MIN_CHECKED - 1)).toBeGreaterThan(MAX_SLIP);
  });
});

describe("nights", () => {
  it("have enough matching positions and a mix of spies", () => {
    const rng = seeded(5);
    for (let i = 0; i < 300; i++) {
      const qubits = dealNight(i % 2 === 0, rng);
      expect(qubits).toHaveLength(QUBITS);
      expect(kept(qubits).length).toBeGreaterThanOrEqual(MIN_KEPT);
      const spies = drawSpies(rng);
      expect(spies).toContain(true);
      expect(spies).toContain(false);
    }
  });
});

describe("judging", () => {
  const same: Qubit = { aliceBit: 0, aliceBasis: "01", bobBasis: "01", bobBit: 0 };
  const bad: Qubit = { ...same, bobBit: 1 };
  const night = [bad, ...Array.from({ length: 19 }, () => same)];
  const first = (from: number, count: number) => Array.from({ length: count }, (_, i) => from + i);

  it("accepts a spy only with a visible difference", () => {
    expect(judgeCall(night, [], "spy", true)).toBe("no-evidence");
    expect(judgeCall(night, first(1, 15), "spy", true)).toBe("no-evidence");
    expect(judgeCall(night, [0], "spy", true)).toBe("caught");
  });

  it("accepts a clean line only with enough checked and enough key left", () => {
    expect(judgeCall(night, [0, ...first(1, 12)], "clean", true)).toBe("ignored-evidence");
    expect(judgeCall(night, first(1, MIN_CHECKED - 1), "clean", false)).toBe("too-early");
    expect(judgeCall(night, first(1, 11), "clean", false)).toBe("clean");
    expect(judgeCall(night, first(1, 12), "clean", false)).toBe("clean");
    expect(judgeCall(night, first(1, 13), "clean", false)).toBe("spent-key");
    expect(judgeCall(night, first(1, 11), "clean", true)).toBe("clean-but-spied");
    expect(passes("clean-but-spied")).toBe(true);
  });
});

describe("a game", () => {
  const rng = seeded(6);
  /** Checks kept bits until there is a difference or enough have been seen, then makes the call. */
  const play = (start: Game) => {
    let game = compareBases(start);
    for (const i of kept(game.qubits)) {
      if (game.checked.length >= MIN_CHECKED || game.checked.some((c) => differs(game.qubits[c]!))) break;
      game = checkBit(game, i);
    }
    return decide(game, game.checked.some((c) => differs(game.qubits[c]!)) ? "spy" : "clean");
  };

  it("is won by three passes in a row", () => {
    let game = newGame(rng);
    for (let n = 0; n < 3; n++) {
      expect(game.night).toBe(n);
      game = play(game);
      expect(passes(game.verdict!)).toBe(true);
      expect(won(game)).toBe(n === 2);
      game = proceed(game, rng);
    }
    expect(game).toMatchObject({ night: 0, verdict: null, checked: [], compared: false });
  });

  it("starts over with new data after a failure", () => {
    const failed = decide(compareBases(proceed(play(newGame(rng)), rng)), "spy");
    expect(failed.verdict).toBe("no-evidence");
    const next = proceed(failed, rng);
    expect(next).toMatchObject({ night: 0, verdict: null, checked: [] });
    expect(next.qubits).not.toEqual(failed.qubits);
  });

  it("checks kept bits at random, each once, and only while the night is open", () => {
    const game = newGame(rng);
    expect(checkRandom(game, RANDOM_CHECKS, rng)).toBe(game);
    const open = compareBases(game);
    const some = checkRandom(open, RANDOM_CHECKS, rng);
    expect(new Set(some.checked).size).toBe(RANDOM_CHECKS);
    for (const i of some.checked) expect(kept(game.qubits)).toContain(i);
    const all = checkRandom(some, QUBITS, rng);
    expect([...all.checked].sort((a, b) => a - b)).toEqual(kept(game.qubits));
    const over = decide(some, "spy");
    expect(checkRandom(over, RANDOM_CHECKS, rng)).toBe(over);
  });

  it("ignores moves that are not allowed", () => {
    const game = newGame(rng);
    const matching = kept(game.qubits)[0]!;
    const dropped = game.qubits.findIndex((q) => q.aliceBasis !== q.bobBasis);
    expect(checkBit(game, matching)).toBe(game);
    expect(decide(game, "clean")).toBe(game);
    expect(proceed(game, rng)).toBe(game);
    const open = compareBases(game);
    expect(checkBit(open, dropped)).toBe(open);
    expect(checkBit(open, 999)).toBe(open);
    const once = checkBit(open, matching);
    expect(checkBit(once, matching)).toBe(once);
  });
});
