import { useEffect, useRef, useState } from "preact/hooks";
import {
  FLIGHTS, KET_NAMES, MAX_GATES, addGate, clear, flightPath, fly, ketOf, landed, launch, nextFlight, predict, probeOf,
  retry, undo, won, type Pilot,
} from "../course/autopilot";
import type { Task } from "../course/task";
import { bloch } from "../sim/qubit";
import type { Scene } from "./scene";
import { Stuck } from "./Stuck";
import { t, type Lang } from "./strings";

const FEEDBACK = { "far-end": "fbFarEnd", equator: "fbEquator", reversed: "fbReversed" } as const;
/** Long enough to watch one flight before the next one starts. */
const PAUSE = 1500;
/** A little longer than the sphere takes to draw a flight. */
const ARRIVE = 1000;

type Props = {
  lang: Lang;
  task: Task;
  /** Held by App, so that leaving the page does not lose the flights flown. */
  pilot: Pilot;
  setPilot: (pilot: Pilot) => void;
  show: (scene: Scene) => void;
  onSolved: () => void;
};

/** "Autopilot". The rules live in course/autopilot.ts; this only shows them. */
export function Autopilot({ lang, task, pilot, setPilot, show, onSolved }: Props) {
  const { flight, program, guess, launch: flown } = pilot;
  const starts = FLIGHTS[flight]!;
  const sorter = starts.length > 1;
  // The sorter flies three times: both possible starts, then the unknown qubit.
  const legs = flown?.mystery ? [starts[0]!, starts[1]!, starts[flown.mystery.which]!] : starts;
  // 1..legs.length: that leg is flying. One more: the last one has arrived and results may show.
  // Coming back to a flown program replays the last leg.
  const [step, setStep] = useState(flown ? legs.length : 0);
  const leg = Math.min(step, legs.length);
  const done = flown !== null && step > legs.length;
  const flying = flown !== null && !done;
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const report = useRef<HTMLDivElement>(null);
  const fresh = useRef(false);

  // Before the launch the arrow waits at the start. The sorter's start is unknown, so no arrow.
  useEffect(() => {
    if (!flown) show({ path: sorter ? [[0, 0, 0]] : [bloch(starts[0]!)] });
    else show({ path: flightPath(legs[leg - 1]!, program), trail: true });
  }, [flight, flown === null, leg]);

  useEffect(() => {
    if (!flown || done) return;
    const timer = setTimeout(() => setStep(step + 1), step < legs.length ? PAUSE : ARRIVE);
    return () => clearTimeout(timer);
  }, [flown, step]);

  // Solved only once the player has seen the last flight arrive.
  useEffect(() => {
    if (done && won(pilot)) onSolved();
  }, [done]);

  useEffect(() => {
    if (fresh.current) report.current?.scrollIntoView({ block: "nearest" });
  }, [step]);

  useEffect(() => {
    if (moved.current) title.current?.focus();
    moved.current = false;
  }, [flight, flown === null]);

  const change = (next: Pilot) => {
    // While the qubit flies nothing can be edited: a locked button must not give the result away early.
    if (next === pilot || flying) return;
    setStep(0);
    setPilot(next);
  };

  const go = () => {
    const next = launch(pilot, Math.random);
    if (next === pilot) return;
    fresh.current = true;
    setStep(1);
    setPilot(next);
  };

  const counted = done && landed(pilot);
  const locked = flying || counted;
  const full = locked || program.length >= MAX_GATES;
  const end = ketOf(fly(starts[0]!, program));
  const probe = probeOf(pilot);

  return (
    <>
      <h3 ref={title} tabIndex={-1}>{t(lang, "autoName")}. {t(lang, "flightN", { n: flight + 1, total: FLIGHTS.length })}</h3>
      <p class="ask">{task.ask[lang]}</p>
      <p>{sorter ? t(lang, "sorterGoal") : t(lang, "flightGoal", { start: ketOf(starts[0]!), goal: "|0⟩" })}</p>
      <div class="row">
        {(["h", "s"] as const).map((gate) => (
          <button key={gate} class="gate" aria-label={t(lang, "addGate", { g: gate.toUpperCase() })} aria-disabled={full}
            onClick={() => change(addGate(pilot, gate))}>{gate.toUpperCase()}</button>
        ))}
        <button aria-disabled={locked || !program.length} onClick={() => change(undo(pilot))}>{t(lang, "undo")}</button>
        <button aria-disabled={locked || !program.length} onClick={() => change(clear(pilot))}>{t(lang, "clear")}</button>
      </div>
      <p class="numbers" aria-live="polite">
        {program.length
          ? t(lang, "program", { p: program.map((gate) => gate.toUpperCase()).join(" → "), n: program.length, max: MAX_GATES })
          : t(lang, "programEmpty")}
      </p>
      <div role="group" aria-labelledby="guess-ask">
        <p id="guess-ask">{t(lang, "probeAsk", { start: probe })}</p>
        <div class="row">
          {KET_NAMES.map((ket) => (
            <button key={ket} class="tab" aria-pressed={guess === ket} aria-disabled={locked || flown !== null}
              onClick={() => change(predict(pilot, ket))}>{ket}</button>
          ))}
        </div>
      </div>
      {!flown && program.length > 0 && !guess && <p class="help">{t(lang, "needGuess")}</p>}
      <button class="primary" aria-disabled={flown !== null || !program.length || !guess} onClick={go}>{t(lang, "launch")}</button>
      <div ref={report} aria-live="polite">
        {flying && (
          <p>
            {!flown.mystery ? t(lang, "flying")
              : leg < legs.length ? t(lang, "flyingFrom", { start: ketOf(legs[leg - 1]!) })
              : t(lang, "flyingUnknown")}
          </p>
        )}
        {done && (
          <>
            {flown.mystery ? (
              <>
                {starts.map((start) => (
                  <p key={ketOf(start)}>{t(lang, "trial", { start: ketOf(start), end: ketOf(fly(start, program)) })}</p>
                ))}
                <p>{t(lang, "mystery", { bit: flown.mystery.bit, start: ketOf(starts[flown.mystery.which]!) })}</p>
                {flown.outcome === "landed" && <p>{t(lang, "sorted")}</p>}
              </>
            ) : (
              <p>{t(lang, "landsOn", { end })}</p>
            )}
            {flown.outcome !== "landed" && (
              // Without an H the arrow never left |1⟩, so there is no "last H" to talk about.
              <p>{t(lang, flown.outcome === "far-end" && !program.includes("h") ? "fbNoH" : FEEDBACK[flown.outcome])}</p>
            )}
            <p class={counted ? "good" : "bad"}>
              <strong>{t(lang, flown.predicted
                ? (counted ? "bothRight" : "flightWrong")
                : (flown.outcome === "landed" ? "guessWrong" : "bothWrong"), { guess: guess!, start: probe })}</strong>
            </p>
            {won(pilot) && <p class="note">{t(lang, "flightsWon")}</p>}
          </>
        )}
      </div>
      {done && !counted && (
        <button onClick={() => { moved.current = true; change(retry(pilot)); }}>{t(lang, "retry")}</button>
      )}
      {counted && (
        <button class="primary" onClick={() => { moved.current = true; change(nextFlight(pilot)); }}>
          {t(lang, won(pilot) ? "playAgain" : "nextFlight")}
        </button>
      )}
      <details class="stuck">
        <summary>{t(lang, "gateMoves")}</summary>
        <p>{task.solution[lang]}</p>
      </details>
      <Stuck lang={lang} />
    </>
  );
}
