import { useEffect, useRef, useState } from "preact/hooks";
import { MAX_LENGTH } from "../course/parse";
import type { PairWriteTask } from "../course/task";
import { framed, predicted, reachesPair, readPairProgram, wrongGuess, type PairProgram } from "../course/write";
import { runPair } from "../sim/pair";
import { AmplitudeBars, LABELS } from "./AmplitudeBars";
import { Stuck } from "./Stuck";
import { t, type Lang } from "./strings";

type Props = {
  lang: Lang;
  task: PairWriteTask;
  onSolved: () => void;
  peeked: boolean;
  onPeek: () => void;
  done: boolean;
};

const complaint = (lang: Lang, task: PairWriteTask, program: Exclude<PairProgram, { ok: true }>) => {
  if (program.error === "bad-line") return t(lang, "errBadPairLine", { n: program.line });
  if (program.error === "not-allowed") return t(lang, "errNotAllowed", { n: program.line, g: program.gate });
  if (program.error === "too-many") return t(lang, "errTooMany", { n: task.maxLines });
  return t(lang, "errTooLong", { n: MAX_LENGTH });
};

/** Type a two-qubit program, predict, then run it. The rules are in course/write.ts. */
export function PairWriteCard({ lang, task, onSolved, peeked, onPeek, done }: Props) {
  const [source, setSource] = useState("");
  const [guess, setGuess] = useState<number[]>([]);
  const [result, setResult] = useState<PairProgram | null>(null);
  const [open, setOpen] = useState(false);
  const report = useRef<HTMLDivElement>(null);
  const ask = task.predict;

  useEffect(() => {
    if (result) report.current?.scrollIntoView({ block: "nearest" });
  }, [result]);

  const choose = (next: number[]) => {
    setGuess(next);
    setResult(null);
  };

  const submit = () => {
    const program = readPairProgram(source, task);
    setResult(program);
    if (!program.ok || guess.length === 0) return;
    const fits = predicted(task, program.ops, guess);
    // Otherwise clicking through the choices would count as solving.
    if (wrongGuess(task, program.ops, guess) && !done) onPeek();
    if (fits && reachesPair(task, program.ops) && !peeked) onSolved();
  };

  const ran = result?.ok && guess.length > 0 ? result.ops : null;
  const reached = ran !== null && reachesPair(task, ran);
  const fits = ran !== null && predicted(task, ran, guess);
  const right = reached && fits;
  const options = ask.kind === "results" ? LABELS.map((label) => ({ en: label, uk: label })) : ask.options.map((option) => option.label);

  return (
    <>
      <p class="ask">{task.ask[lang]}</p>
      {task.frame && <p class="help">{t(lang, "frameNote")}</p>}
      <label for={`${task.id}-program`}>{t(lang, "programLabel")}</label>
      <p class="help" id={`${task.id}-allowed`}>{t(lang, "allowedPairGates", { gates: task.allowed.join(", "), n: task.maxLines })}</p>
      <textarea id={`${task.id}-program`} aria-describedby={`${task.id}-allowed`} rows={6} value={source} placeholder="qc.h(0)"
        spellcheck={false} autocapitalize="off" autocomplete="off" autocorrect="off"
        onInput={(e) => {
          setSource(e.currentTarget.value);
          // A new program means a new prediction.
          choose([]);
        }} />
      <fieldset>
        <legend>{ask.ask[lang]}</legend>
        {options.map((option, i) => (
          <label key={option.en} class="option">
            {ask.kind === "results" ? (
              <input type="checkbox" checked={guess.includes(i)}
                onChange={(e) => choose(e.currentTarget.checked ? [...guess, i] : guess.filter((k) => k !== i))} />
            ) : (
              <input type="radio" name={task.id} checked={guess[0] === i} onChange={() => choose([i])} />
            )}
            {option[lang]}
          </label>
        ))}
      </fieldset>
      <div class="row">
        <button class="primary" type="button" disabled={!source.trim()} onClick={submit}>{t(lang, "runProgram")}</button>
        <button type="button" aria-expanded={open} onClick={() => { setOpen(!open); if (!right) onPeek(); }}>{t(lang, "solution")}</button>
      </div>
      <div ref={report} aria-live="polite">
        {result && !result.ok && <p class="verdict bad">{complaint(lang, task, result)}</p>}
        {result?.ok && guess.length === 0 && <p class="help">{t(lang, "pairNeedGuess")}</p>}
        {ran && (
          <>
            <p class={right ? "verdict good" : "verdict bad"}>{t(lang, right ? "right" : "notYet")}</p>
            {!reached && <p>{t(lang, "writeMissed")}</p>}
            {wrongGuess(task, ran, guess) && <p>{t(lang, "pairGuessWrong")}</p>}
            {right && peeked && <p class="help">{t(lang, "notCounted")}</p>}
            <AmplitudeBars lang={lang} pair={runPair(ran, runPair(task.frame?.before ?? []))} title={t(lang, task.frame ? "boxAlone" : "pairEnds")} />
            {task.frame && <AmplitudeBars lang={lang} pair={framed(task, ran)} title={t(lang, "withFrame")} />}
          </>
        )}
        {open && <p class="explain">{task.solution[lang]}</p>}
      </div>
      <Stuck lang={lang} />
    </>
  );
}
