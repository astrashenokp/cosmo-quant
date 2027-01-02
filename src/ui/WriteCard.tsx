import { useEffect, useRef, useState } from "preact/hooks";
import { KET_NAMES, ketOf, type Ket } from "../course/autopilot";
import { MAX_LENGTH } from "../course/parse";
import type { WriteTask } from "../course/task";
import { probeStarts, reaches, readProgram, type Program } from "../course/write";
import { apply, bloch, path, run, type Gate, type State, type Vec3 } from "../sim/qubit";
import type { Scene } from "./scene";
import { Stuck } from "./Stuck";
import { t, type Lang } from "./strings";

type Props = {
  lang: Lang;
  task: WriteTask;
  visual: boolean;
  show: (scene: Scene) => void;
  onSolved: () => void;
  peeked: boolean;
  onPeek: () => void;
  done: boolean;
};

const complaint = (lang: Lang, task: WriteTask, program: Exclude<Program, { ok: true }>) => {
  if (program.error === "bad-line") return t(lang, "errBadLine", { n: program.line });
  if (program.error === "not-allowed") return t(lang, "errNotAllowed", { n: program.line, g: program.gate });
  if (program.error === "too-many") return t(lang, "errTooMany", { n: task.maxLines });
  return t(lang, "errTooLong", { n: MAX_LENGTH });
};

/** Type a program, say where it takes another start, then watch it fly. The rules are in course/write.ts. */
export function WriteCard({ lang, task, visual, show, onSolved, peeked, onPeek, done }: Props) {
  const [source, setSource] = useState("");
  const [guess, setGuess] = useState<Ket | null>(null);
  const [result, setResult] = useState<Program | null>(null);
  const [open, setOpen] = useState(false);
  const [probe] = useState(() => {
    const starts = probeStarts(task);
    return starts[Math.floor(Math.random() * starts.length)]!;
  });
  const start = task.tests[0]!.start;
  const report = useRef<HTMLDivElement>(null);

  useEffect(() => show({ path: [bloch(start)] }), []);
  useEffect(() => {
    if (result) report.current?.scrollIntoView({ block: "nearest" });
  }, [result]);

  const fly = (from: State, gates: readonly Gate[]) => {
    let state = from;
    const points: Vec3[] = [bloch(from)];
    for (const gate of gates) {
      points.push(...path(state, gate, 24));
      state = apply(state, gate);
    }
    show({ path: [bloch(from)] });
    requestAnimationFrame(() => show({ path: points, trail: true }));
  };

  const edit = (text: string) => {
    setSource(text);
    // A new program means a new prediction.
    setGuess(null);
    if (result) show({ path: [bloch(start)] });
    setResult(null);
  };

  const submit = () => {
    const program = readProgram(source, task);
    setResult(program);
    if (!program.ok || guess === null) return;
    fly(start, program.gates);
    const predicted = ketOf(run(program.gates, probe)) === guess;
    // As with multiple choice: otherwise clicking through the six kets would count as solving.
    if (!predicted && !done) onPeek();
    if (predicted && reaches(task, program.gates) && !peeked) onSolved();
  };

  const flown = result?.ok && guess !== null ? result.gates : null;
  const reached = flown !== null && reaches(task, flown);
  const predicted = flown !== null && ketOf(run(flown, probe)) === guess;
  const right = reached && predicted;
  const from = [...task.tests.map((test) => test.start), probe];

  return (
    <>
      <p class="ask">{task.ask[lang]}</p>
      <label for={`${task.id}-program`}>{t(lang, "programLabel")}</label>
      <p class="help" id={`${task.id}-allowed`}>{t(lang, "allowedGates", { gates: task.allowed.join(", "), n: task.maxLines })}</p>
      <textarea id={`${task.id}-program`} aria-describedby={`${task.id}-allowed`} rows={5} value={source} placeholder="qc.h(0)"
        spellcheck={false} autocapitalize="off" autocomplete="off" autocorrect="off"
        onInput={(e) => edit(e.currentTarget.value)} />
      <div role="group" aria-labelledby={`${task.id}-guess`}>
        <p id={`${task.id}-guess`}>{t(lang, "probeAsk", { start: ketOf(probe) })}</p>
        <div class="row">
          {KET_NAMES.map((ket) => (
            <button key={ket} type="button" class="tab" aria-pressed={guess === ket}
              onClick={() => { setGuess(ket); setResult(null); }}>{ket}</button>
          ))}
        </div>
      </div>
      <div class="row">
        <button class="primary" type="button" disabled={!source.trim()} onClick={submit}>{t(lang, "runProgram")}</button>
        <button type="button" aria-expanded={open} onClick={() => { setOpen(!open); if (!right) onPeek(); }}>{t(lang, "solution")}</button>
      </div>
      <div ref={report} aria-live="polite">
        {result && !result.ok && <p class="verdict bad">{complaint(lang, task, result)}</p>}
        {result?.ok && guess === null && <p class="help">{t(lang, "writeNeedGuess")}</p>}
        {flown && (
          <>
            <p class={right ? "verdict good" : "verdict bad"}>{t(lang, right ? "right" : "notYet")}</p>
            {from.map((state) => (
              <p key={ketOf(state)}>{t(lang, "endsFrom", { start: ketOf(state), end: ketOf(run(flown, state)) })}</p>
            ))}
            {!reached && <p>{t(lang, "writeMissed")}</p>}
            {!predicted && <p>{t(lang, "writeGuessWrong", { start: ketOf(probe), guess: guess! })}</p>}
            {right && peeked && <p class="help">{t(lang, "notCounted")}</p>}
          </>
        )}
        {open && <p class="explain">{task.solution[lang]}</p>}
      </div>
      {flown && visual && (
        <div class="row">
          {from.map((state) => (
            <button key={ketOf(state)} type="button" onClick={() => fly(state, flown)}>{t(lang, "flyFrom", { start: ketOf(state) })}</button>
          ))}
        </div>
      )}
      <Stuck lang={lang} />
    </>
  );
}
