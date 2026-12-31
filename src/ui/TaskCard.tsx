import { useEffect, useRef, useState } from "preact/hooks";
import { step as runStep, type Run } from "../course/circuit";
import { toQiskit } from "../course/qiskit";
import { judge, parseAnswer, type Task, type Verdict } from "../course/task";
import { apply, bloch, countZeros, path, type Gate, type State, type Vec3 } from "../sim/qubit";
import { Bars } from "./Bars";
import { Code } from "./Code";
import type { Scene } from "./scene";
import { Stuck } from "./Stuck";
import { t, type Lang } from "./strings";

type Props = { lang: Lang; task: Task; visual: boolean; show: (scene: Scene) => void; onSolved: () => void };

const FEEDBACK = {
  amplitude: "fbAmplitude", "other-outcome": "fbOther", "not-percent": "fbPercent", "forgot-stopped": "fbStopped", wrong: "fbWrong",
} as const;
// Rounding noise must not print as "−0.00".
const signed = (x: number) => (Math.abs(x) < 0.005 ? 0 : x).toFixed(2).replace("-", "−");
const gateName = (gate: Gate) => ("angle" in gate ? `R(${gate.angle / 2}°)` : gate.name.toUpperCase());
const startOf = (task: Task) => (task.kind === "percent" ? task.state : task.kind === "count" ? task.start : task.demos[0]!.start);

/** One textbook task: answer it on paper or in your head, with the sphere as an optional aid. */
export function TaskCard({ lang, task, visual, show, onSolved }: Props) {
  const [answer, setAnswer] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [open, setOpen] = useState(false);
  const [peeked, setPeeked] = useState(false);
  const [skipped, setSkipped] = useState<number[]>([]);
  const [run, setRun] = useState<Run & { at: number }>(() => ({ state: startOf(task), bit: 0, at: 0 }));
  const [chosen, setChosen] = useState<number | null>(null);
  const [watched, setWatched] = useState<State | null>(null);
  const [zeros, setZeros] = useState<number | null>(null);

  useEffect(() => show({ path: [bloch(run.state)] }), []);

  // The readout under the step and demo buttons must not stay off screen.
  const readout = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (watched || run.at > 0) readout.current?.scrollIntoView({ block: "nearest" });
  }, [watched, run]);

  const value = task.kind === "choice" ? chosen : parseAnswer(answer, task.kind);

  const check = () => {
    if (value === null) return;
    const next = judge(task, value, answer.includes("%"));
    setVerdict(next);
    if (next === "right") {
      setOpen(true);
      if (!peeked) onSolved();
    }
  };

  const walk = () => {
    if (task.kind !== "count") return;
    const instruction = task.circuit[run.at];
    if (!instruction) {
      show({ path: [bloch(task.start)] });
      setSkipped([]);
      return setRun({ state: task.start, bit: 0, at: 0 });
    }
    const next = runStep(run, instruction, Math.random);
    const moved = instruction !== "measure" && next.state !== run.state;
    if (instruction !== "measure" && !moved) setSkipped([...skipped, run.at]);
    show({ path: moved ? path(run.state, instruction.gate) : [bloch(next.state)], trail: moved });
    setRun({ ...next, at: run.at + 1 });
  };

  // Plays a whole demonstration as one line of movement.
  const watch = (start: State, circuit: readonly Gate[]) => {
    let state = start;
    const points: Vec3[] = [bloch(start)];
    for (const gate of circuit) {
      points.push(...path(state, gate, 24));
      state = apply(state, gate);
    }
    show({ path: [bloch(start)] });
    requestAnimationFrame(() => show({ path: points, trail: true }));
    setWatched(state);
  };

  const name = (i: number) => {
    const instruction = task.kind === "count" ? task.circuit[i]! : "measure";
    if (instruction === "measure") return t(lang, "stepMeasure");
    const gate = gateName(instruction.gate);
    return instruction.onlyIf === undefined ? gate : t(lang, "stepIf", { gate, bit: instruction.onlyIf });
  };

  return (
    <>
      <p class="ask">{task.ask[lang]}</p>
      <form class="row" onSubmit={(e) => { e.preventDefault(); check(); }}>
        {task.kind === "choice" ? (
          <fieldset>
            <legend class="sr-only">{t(lang, "chooseOne")}</legend>
            {task.options.map((option, i) => (
              <label key={option.en} class="option">
                <input type="radio" name={task.id} checked={chosen === i} onChange={() => { setChosen(i); setVerdict(null); }} />
                {option[lang]}
              </label>
            ))}
          </fieldset>
        ) : (
          <input value={answer} inputMode="text" autoComplete="off" maxLength={12}
            aria-label={t(lang, task.kind === "percent" ? "answerPercent" : "answerCount", { n: task.kind === "count" ? task.shots : 0 })}
            placeholder={task.kind === "percent" ? "%" : `0–${task.shots}`}
            onInput={(e) => { setAnswer(e.currentTarget.value); setVerdict(null); }} />
        )}
        <button class="primary" type="submit" disabled={value === null}>{t(lang, "check")}</button>
        <button type="button" onClick={() => { setOpen(!open); if (verdict !== "right") setPeeked(true); }} aria-expanded={open}>{t(lang, "solution")}</button>
      </form>
      {task.kind !== "choice" && (
        <p class="help">{t(lang, task.kind === "percent" ? "answerPercent" : "answerCount", { n: task.kind === "count" ? task.shots : 0 })}</p>
      )}
      <div aria-live="polite">
        {task.kind !== "choice" && answer.trim() !== "" && value === null && (
          <p class="help">{t(lang, task.kind === "percent" ? "fbPercent" : "fbCount")}</p>
        )}
        {verdict && (
          <p class={verdict === "right" ? "verdict good" : "verdict bad"}>
            {t(lang, verdict === "right" ? "right" : "notYet")}
          </p>
        )}
        {verdict && verdict !== "right" && <p>{t(lang, task.kind === "choice" ? "fbChoice" : FEEDBACK[verdict])}</p>}
        {verdict === "right" && peeked && <p class="help">{t(lang, "notCounted")}</p>}
        {open && <p class="explain">{task.solution[lang]}</p>}
      </div>

      {/* Running the code would give the answer away, so it waits for one. */}
      {task.kind !== "choice" && (verdict === "right" || peeked) && (
        <Code lang={lang} code={task.kind === "count"
          ? toQiskit(task.start, task.circuit, task.shots)
          : toQiskit(task.state, [], 100)} />
      )}
      <Stuck lang={lang} />

      {visual && task.kind === "percent" && (
        <>
          <button onClick={() => setZeros(countZeros(task.state, 100, Math.random))}>{t(lang, "shots")}</button>
          {zeros !== null && <Bars zeros={zeros} shots={100} />}
        </>
      )}
      {visual && task.kind === "choice" && (
        <div class="play">
          <p class="help">{t(lang, "watchHelp")}</p>
          <div class="row">
            {task.demos.map((demo) => (
              <button key={demo.label.en} onClick={() => watch(demo.start, demo.circuit)}>{demo.label[lang]}</button>
            ))}
          </div>
          {watched && (
            <p ref={readout} aria-live="polite" class="help">{t(lang, "qubitNow", { a: signed(watched[0][0]), b: signed(watched[1][0]) })}</p>
          )}
        </div>
      )}
      {visual && task.kind === "count" && (
        <div class="play">
          <p class="help">{t(lang, "walkHelp")}</p>
          <ol class="circuit">
            {task.circuit.map((_, i) => (
              <li key={i} class={i < run.at ? "done" : undefined} aria-current={i === run.at ? "step" : undefined}>{name(i)}{skipped.includes(i) && ` (${t(lang, "skipped")})`}</li>
            ))}
          </ol>
          <button onClick={walk}>{t(lang, run.at < task.circuit.length ? "walk" : "walkAgain")}</button>
          <p ref={readout} aria-live="polite" class="help">
            {t(lang, "qubitNow", { a: signed(run.state[0][0]), b: signed(run.state[1][0]) })} {t(lang, "bit", { bit: run.bit })}
          </p>
        </div>
      )}
    </>
  );
}
