import { describe, expect, it } from "vitest";
import { MAX_GATES, MAX_LENGTH, parse } from "./parse";

const bad = (source: string, line = 1, qubits: 1 | 2 = 2) =>
  expect(parse(source, qubits), JSON.stringify(source)).toEqual({ ok: false, line });

describe("accepted text", () => {
  it("reads gates, comments and blank lines", () => {
    const source = "# Bell pair\r\n\r\nqc.h(0)  # coin\r\n  # indented note\n\t\nqc.cx(0, 1)\nqc.cx(1,0)\n";
    expect(parse(source, 2)).toEqual({
      ok: true,
      ops: [{ name: "h", q: 0 }, { name: "cx", control: 0, target: 1 }, { name: "cx", control: 1, target: 0 }],
    });
  });

  it("reads every one-qubit gate on both qubits", () => {
    for (const name of ["h", "x", "y", "z", "s"])
      for (const q of [0, 1]) expect(parse(`qc.${name}(${q})`, 2)).toEqual({ ok: true, ops: [{ name, q }] });
  });

  it("accepts spaces inside the parentheses, after the comma, and a trailing non-breaking space", () => {
    expect(parse("qc.h( 0 )\u00a0\nqc.cx( 0,  1 )\nqc.cx(1 , 0)\u00a0# copied", 2)).toEqual({
      ok: true,
      ops: [{ name: "h", q: 0 }, { name: "cx", control: 0, target: 1 }, { name: "cx", control: 1, target: 0 }],
    });
  });

  it("accepts an empty program", () => {
    expect(parse("", 1)).toEqual({ ok: true, ops: [] });
  });
});

describe("refused text", () => {
  it("allows only qubit 0 and no cx for one qubit", () => {
    expect(parse("qc.h(0)", 1).ok).toBe(true);
    bad("qc.h(1)", 1, 1);
    bad("qc.cx(0, 1)", 1, 1);
  });

  it("reports the first bad line", () => {
    bad("qc.h(0)\n\n# ok\nqc.t(0)\nnonsense", 4);
  });

  it.each([
    "qc.h(2)", "qc.h(-1)", "qc.h(00)", "qc.h()", "qc.h(0, 1)", "qc.H(0)", " qc.h(0)", "\tqc.h(0)", "  qc.cx(0, 1)", "\u00a0qc.h(0)", "qc.h(0);qc.x(0)",
    "qc.h(0) qc.x(0)", "qc.cx(0, 0)", "qc.cx(1, 1)", "qc.cx(0)", "qc.rx(1, 0)", "qc.measure(0, 0)",
    "import os", "__import__('os').system('ls')", "alert(1)", "<img src=x onerror=alert(1)>",
    "qc.constructor(0)", "qc.__proto__(0)", "qс.h(0)", "qc.h(0)\u2028qc.x(0)", "qc.h(0)\0", "\u00a0",
  ])("refuses %j", (source) => bad(source));

  it("stops at the gate limit", () => {
    const gates = (n: number) => "qc.x(0)\n".repeat(n);
    expect(parse(gates(MAX_GATES), 1).ok).toBe(true);
    bad(gates(MAX_GATES + 1), MAX_GATES + 1);
  });

  it("stops at the length limit, even for harmless or huge text", () => {
    expect(parse("#".repeat(MAX_LENGTH), 1).ok).toBe(true);
    bad("#".repeat(MAX_LENGTH + 1));
    bad(`qc.h(0)\n${"#".repeat(MAX_LENGTH)}`, 2);
    bad(" ".repeat(1_000_000));
    bad("\n".repeat(1_000_000), MAX_LENGTH + 2);
  });
});
