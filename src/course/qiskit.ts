// The same experiment written for Qiskit 2, read-only. One qubit, one classical bit.
import type { Gate, State } from "../sim/qubit";
import type { Instruction } from "./circuit";

const num = (x: number) => String(Number(x.toFixed(6)));

const gateLine = (gate: Gate) => {
  if (!("angle" in gate)) return `qc.${gate.name}(0)`;
  return `qc.${gate.name}(radians(${num(gate.angle)}), 0)`;
};

/** `start` must have real amplitudes. A final measurement is added when the circuit has none. */
export function toQiskit(start: State, circuit: readonly Instruction[], shots: number) {
  const [[a], [b]] = start;
  const prepare: string[] = [];
  if (Math.abs(a) < 1e-9 && b > 0) prepare.push("# prepare |1⟩", "qc.x(0)");
  else if (Math.abs(b) > 1e-9 || a < 0) prepare.push("# prepare the state", `qc.ry(2 * atan2(${num(b)}, ${num(a)}), 0)`);

  const steps = circuit.includes("measure") ? circuit : [...circuit, "measure" as const];
  const body = steps.flatMap((step) => {
    if (step === "measure") return ["qc.measure(0, 0)"];
    const note = step.gate.name === "ry" ? ["# ry takes twice the angle on the circle"] : [];
    if (step.onlyIf === undefined) return [...note, gateLine(step.gate)];
    return [`with qc.if_test((qc.clbits[0], ${step.onlyIf})):`, `    ${gateLine(step.gate)}`];
  });

  const lines = [...prepare, ...body];
  const math = ["atan2", "radians"].filter((name) => lines.some((line) => line.includes(`${name}(`)));
  return [
    ...(math.length ? [`from math import ${math.join(", ")}`] : []),
    "from qiskit import QuantumCircuit",
    "from qiskit_aer import AerSimulator",
    "",
    "qc = QuantumCircuit(1, 1)",
    ...lines,
    "",
    `job = AerSimulator().run(qc, shots=${shots})`,
    "print(job.result().get_counts())",
  ].join("\n");
}
