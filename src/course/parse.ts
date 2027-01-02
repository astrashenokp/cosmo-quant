// Reads the few Qiskit lines a player may type. The text is only matched, never run.
import type { Op, Qubit } from "../sim/pair";

export const MAX_LENGTH = 500;
export const MAX_GATES = 12;

export type Parsed = { ok: true; ops: Op[] } | { ok: false; line: number };

// No indentation, as in Python. A non-breaking space at the end often comes with copied text.
const GATE = /^qc\.([hxyzs])\([ \t]*([01])[ \t]*\)[ \t\u00a0]*(?:#.*)?$/;
const CX = /^qc\.cx\([ \t]*([01])[ \t]*,[ \t]*([01])[ \t]*\)[ \t\u00a0]*(?:#.*)?$/;
const EMPTY = /^[ \t]*(?:#.*)?$/;

function parseLine(line: string, qubits: 1 | 2): Op | null {
  const gate = GATE.exec(line);
  if (gate) {
    const q = Number(gate[2]) as Qubit;
    return q < qubits ? { name: gate[1] as "h" | "x" | "y" | "z" | "s", q } : null;
  }
  const cx = CX.exec(line);
  if (!cx || qubits < 2 || cx[1] === cx[2]) return null;
  return { name: "cx", control: Number(cx[1]) as Qubit, target: Number(cx[2]) as Qubit };
}

const lines = (source: string) => source.split(/\r\n|\r|\n/);

/** `line` counts from 1. For a text that is too long it is the line where the limit is passed. */
export function parse(source: string, qubits: 1 | 2): Parsed {
  if (source.length > MAX_LENGTH) return { ok: false, line: lines(source.slice(0, MAX_LENGTH + 1)).length };
  const ops: Op[] = [];
  for (const [i, line] of lines(source).entries()) {
    if (EMPTY.test(line)) continue;
    const op = parseLine(line, qubits);
    if (!op || ops.length === MAX_GATES) return { ok: false, line: i + 1 };
    ops.push(op);
  }
  return { ok: true, ops };
}
