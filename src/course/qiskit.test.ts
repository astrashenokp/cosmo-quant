import { expect, it } from "vitest";
import { ONE, ZERO } from "../sim/qubit";
import { toQiskit, toQiskitPair } from "./qiskit";
import { real } from "./task";

it("writes a plain circuit and adds the measurement", () => {
  const code = toQiskit(ZERO, [{ gate: { name: "h" } }], 100);
  expect(code).toContain("qc.h(0)\nqc.measure(0, 0)");
  expect(code).not.toContain("from math");
});

it("prepares other states and conditions gates on the bit", () => {
  expect(toQiskit(ONE, [], 10)).toContain("qc.x(0)");
  expect(toQiskit(real(0.6, -0.8), [], 10)).toContain("qc.ry(2 * atan2(-0.8, 0.6), 0)");
  const code = toQiskit(ZERO, ["measure", { gate: { name: "h" }, onlyIf: 0 }, "measure"], 10);
  expect(code).toContain("with qc.if_test((qc.clbits[0], 0)):\n    qc.h(0)");
});

it("writes a two-qubit circuit and measures both", () => {
  const code = toQiskitPair([{ name: "h", q: 0 }, { name: "cx", control: 0, target: 1 }, { name: "x", q: 1 }], 100);
  expect(code).toBe([
    "from qiskit import QuantumCircuit",
    "from qiskit_aer import AerSimulator",
    "",
    "qc = QuantumCircuit(2, 2)",
    "qc.h(0)",
    "qc.cx(0, 1)",
    "qc.x(1)",
    "qc.measure([0, 1], [0, 1])",
    "",
    "job = AerSimulator().run(qc, shots=100)",
    "print(job.result().get_counts())",
  ].join("\n"));
  expect(toQiskitPair([{ name: "ry", angle: 90, q: 1 }], 1)).toMatch(/^from math import radians\n[\s\S]*qc\.ry\(radians\(90\), 1\)/);
});
