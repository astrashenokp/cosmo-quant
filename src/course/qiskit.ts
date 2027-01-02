// The same experiment written for Qiskit 2, read-only.
import type { Op } from "../sim/pair";
import type { Gate, State } from "../sim/qubit";
import type { Instruction } from "./circuit";

const num = (x: number) => String(Number(x.toFixed(6)));

const gateLine = (gate: Gate, q = 0) => {
  if (!("angle" in gate)) return `qc.${gate.name}(${q})`;
  return `qc.${gate.name}(radians(${num(gate.angle)}), ${q})`;
};

const EPS = 1e-9;

/** Code that makes `start` from |0⟩. A global phase, which no measurement can see, is left out. */
function preparation([[a, ai], [b, bi]]: State): string[] {
  const complex = Math.abs(ai) > EPS || Math.abs(bi) > EPS;
  const sizeA = Math.hypot(a, ai), sizeB = Math.hypot(b, bi);
  // The phase of b seen from a, in degrees. For real amplitudes the signs are kept as they are.
  const turn = complex ? ((Math.atan2(bi, b) - Math.atan2(ai, a)) * 180) / Math.PI : 0;
  if (sizeA < EPS && (complex || b > 0)) return ["# prepare |1⟩", "qc.x(0)"];
  const flat = Math.abs(Math.sin((turn * Math.PI) / 180)) < EPS;
  const x = complex ? sizeA : a;
  const y = complex ? sizeB * (flat ? Math.cos((turn * Math.PI) / 180) : 1) : b;
  if (Math.abs(y) < EPS && x > 0) return [];
  const lines = ["# prepare the state", `qc.ry(2 * atan2(${num(y)}, ${num(x)}), 0)`];
  if (!flat) lines.push(`qc.p(radians(${num(((turn + 540) % 360) - 180)}), 0)`);
  return lines;
}

/** The imports, the circuit of `size` qubits and as many bits, and the run. */
function script(size: 1 | 2, lines: readonly string[], shots: number) {
  const math = ["atan2", "radians"].filter((name) => lines.some((line) => line.includes(`${name}(`)));
  return [
    ...(math.length ? [`from math import ${math.join(", ")}`] : []),
    "from qiskit import QuantumCircuit",
    "from qiskit_aer import AerSimulator",
    "",
    `qc = QuantumCircuit(${size}, ${size})`,
    ...lines,
    "",
    `job = AerSimulator().run(qc, shots=${shots})`,
    "print(job.result().get_counts())",
  ].join("\n");
}

/** A final measurement is added when the circuit has none. */
export function toQiskit(start: State, circuit: readonly Instruction[], shots: number) {
  const prepare = preparation(start);
  const steps = circuit.includes("measure") ? circuit : [...circuit, "measure" as const];
  const body = steps.flatMap((step) => {
    if (step === "measure") return ["qc.measure(0, 0)"];
    const note = step.gate.name === "ry" ? ["# ry takes twice the angle on the circle"] : [];
    if (step.onlyIf === undefined) return [...note, gateLine(step.gate)];
    return [`with qc.if_test((qc.clbits[0], ${step.onlyIf})):`, `    ${gateLine(step.gate)}`];
  });

  return script(1, [...prepare, ...body], shots);
}

/** Two qubits from |00⟩, both measured at the end. */
export function toQiskitPair(ops: readonly Op[], shots: number) {
  const body = ops.map((op) => (op.name === "cx" ? `qc.cx(${op.control}, ${op.target})` : gateLine(op, op.q)));
  return script(2, [...body, "qc.measure([0, 1], [0, 1])"], shots);
}
