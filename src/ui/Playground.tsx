import { useEffect, useState } from "preact/hooks";
import { toQiskit } from "../course/qiskit";
import { real, type LessonStep } from "../course/task";
import { apply, bloch, countZeros, measure, path, probabilityOfZero, type Gate, type State } from "../sim/qubit";
import { Bars } from "./Bars";
import { Code } from "./Code";
import { amplitude, percent } from "./format";
import type { Scene } from "./scene";
import { t, type Lang } from "./strings";

const turned = (degrees: number) => real(Math.cos((degrees * Math.PI) / 360), Math.sin((degrees * Math.PI) / 360));

/** The "try it yourself" part of a lesson step. */
export function Playground({ lang, step, show }: { lang: Lang; step: LessonStep; show: (scene: Scene) => void }) {
  const [chosen, setChosen] = useState(0);
  const [angle, setAngle] = useState(60);
  const prepared: State = step.turn ? turned(angle) : step.states[chosen]!.state;
  const [state, setState] = useState(prepared);
  const [result, setResult] = useState<{ bit: 0 | 1; n: number } | null>(null);
  const [zeros, setZeros] = useState<number | null>(null);
  const [drop, setDrop] = useState(0);
  // What 100 fresh copies are made of: the prepared state with the gates so far, not a measured one.
  const [source, setSource] = useState(prepared);
  const [applied, setApplied] = useState<Gate[]>([]);

  useEffect(() => show({ path: [bloch(prepared)] }), []);

  const prepare = (next: State) => {
    show({ path: [bloch(next)] });
    setState(next);
    setSource(next);
    setApplied([]);
    setResult(null);
    setZeros(null);
  };

  const once = () => {
    const { result: bit, after } = measure(state, Math.random);
    show({ path: [bloch(after)] });
    setState(after);
    setResult({ bit, n: (result?.n ?? 0) + 1 });
  };

  return (
    <div class="play">
      {step.states.length > 1 && (
        <div class="row">
          {step.states.map((choice, i) => (
            <button key={choice.label} aria-pressed={i === chosen} onClick={() => { setChosen(i); prepare(choice.state); }}>
              {choice.label}
            </button>
          ))}
        </div>
      )}
      {step.turn && (
        <label>
          {t(lang, "turnArrow")}. {t(lang, "circleAngle", { t: Math.round((Math.atan2(state[1][0], state[0][0]) * 180) / Math.PI) || 0 })}
          <input type="range" min="-180" max="180" value={angle}
            onInput={(e) => { const next = Number(e.currentTarget.value); setAngle(next); prepare(turned(next)); }} />
        </label>
      )}
      <p class="numbers">
        a = {amplitude(state[0])}, b = {amplitude(state[1])}<br />
        {t(lang, "chances", { zero: percent(probabilityOfZero(state)), one: percent(1 - probabilityOfZero(state)) })}
      </p>
      <div class="row">
        {step.gates?.map((name) => (
          <button key={name} class="primary" onClick={() => {
            show({ path: path(state, { name }), trail: true });
            setState(apply(state, { name }));
            setSource(apply(source, { name }));
            setApplied([...applied, { name }]);
            setResult(null);
            setZeros(null);
          }}>{name.toUpperCase()}</button>
        ))}
        <button class="primary" onClick={once}>{t(lang, "measure")}</button>
        {!step.once && (
          <button onClick={() => { setZeros(countZeros(source, 100, Math.random)); setDrop(drop + 1); }}>{t(lang, "shots")}</button>
        )}
        <button onClick={() => prepare(prepared)}>{t(lang, "prepareAgain")}</button>
      </div>
      <p aria-live="polite" class="note">{result && t(lang, "result", { n: result.n, r: result.bit })}</p>
      <div aria-live="polite">
        {zeros !== null && (
          <>
            <p class="help">{t(lang, "freshCopies")}</p>
            <p class="sr-only">{t(lang, "shotsResult", { zeros, ones: 100 - zeros })}</p>
            <Bars key={drop} zeros={zeros} shots={100} />
          </>
        )}
      </div>
      {!step.once && <Code lang={lang} code={toQiskit(prepared, applied.map((gate) => ({ gate })), 100)} />}
    </div>
  );
}
