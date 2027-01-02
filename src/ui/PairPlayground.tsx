import { useState } from "preact/hooks";
import { BOXES, MIRROR, opsOf } from "../course/boxes";
import { toQiskitPair } from "../course/qiskit";
import type { LessonStep } from "../course/task";
import { measureQubit, runPair, sample, type Counts, type Op, type Qubit } from "../sim/pair";
import { AmplitudeBars, LABELS } from "./AmplitudeBars";
import { Code } from "./Code";
import { t, type Lang } from "./strings";

const another = (count: number, not: number) => (not + 1 + Math.floor(Math.random() * (count - 1))) % count;

const lineName = (lang: Lang, line: string) =>
  line === "box" ? t(lang, "boxButton") : line === "mirror" ? t(lang, "mirrorButton") : line;

/** The "try it yourself" part of a two-qubit lesson step. */
export function PairPlayground({ lang, step }: { lang: Lang; step: LessonStep }) {
  const { prepare, lines, box: kind } = step.pair!;
  const prepared = runPair(prepare);
  const [box, setBox] = useState(() => (kind ? Math.floor(Math.random() * BOXES[kind].length) : 0));
  const [changed, setChanged] = useState(false);
  const [state, setState] = useState(prepared);
  // What 100 fresh copies are made of: the prepared pair with the gates so far, not a measured one.
  const [applied, setApplied] = useState<readonly Op[]>([]);
  const [result, setResult] = useState<{ q: Qubit; bit: 0 | 1; n: number } | null>(null);
  const [counts, setCounts] = useState<{ hits: Counts; n: number } | null>(null);

  const reset = () => {
    setState(prepared);
    setApplied([]);
    setResult(null);
    setCounts(null);
  };

  const press = (line: string) => {
    const ops = opsOf(line, kind && BOXES[kind][box]);
    setState(runPair(ops, state));
    setApplied([...applied, ...ops]);
    setResult(null);
    setCounts(null);
    setChanged(false);
  };

  const measureOne = (q: Qubit) => {
    const { result: bit, after } = measureQubit(state, q, Math.random);
    setState(after);
    setResult({ q, bit, n: (result?.n ?? 0) + 1 });
  };

  return (
    <div class="play">
      <p class="help">{t(lang, "barsHelp")}</p>
      <AmplitudeBars lang={lang} pair={state} />
      <div class="row">
        {lines.map((line) => (
          <button key={line} class="primary" onClick={() => press(line)}>{lineName(lang, line)}</button>
        ))}
      </div>
      <div class="row">
        {([0, 1] as const).map((q) => (
          <button key={q} onClick={() => measureOne(q)}>{t(lang, "measureQubit", { q })}</button>
        ))}
        {!step.once && (
          <button onClick={() => setCounts({ hits: sample(runPair(applied, prepared), 100, Math.random), n: (counts?.n ?? 0) + 1 })}>
            {t(lang, "shots")}
          </button>
        )}
        <button onClick={reset}>{t(lang, "prepareAgain")}</button>
        {kind && (
          <button onClick={() => { setBox(another(BOXES[kind].length, box)); reset(); setChanged(true); }}>{t(lang, "anotherBox")}</button>
        )}
      </div>
      <p aria-live="polite" class="note">
        {result ? t(lang, "qubitResult", { n: result.n, q: result.q, r: result.bit }) : changed && t(lang, "newBox")}
      </p>
      <div aria-live="polite">
        {counts && (
          <>
            <p class="help">{t(lang, "freshPairs")}</p>
            <ul class="counts">
              {LABELS.map((label) => <li key={label}>{label}: {counts.hits[label]}</li>)}
            </ul>
          </>
        )}
      </div>
      {lines.includes("mirror") && (
        <details class="stuck">
          <summary>{t(lang, "mirrorLines")}</summary>
          <pre tabIndex={0}><code>{MIRROR.map((op) => (op.name === "cx" ? `qc.cx(${op.control}, ${op.target})` : `qc.${op.name}(${op.q})`)).join("\n")}</code></pre>
        </details>
      )}
      {/* The code of a box step would show what is inside the box. */}
      {!step.once && !kind && <Code lang={lang} code={toQiskitPair([...prepare, ...applied], 100)} />}
    </div>
  );
}
