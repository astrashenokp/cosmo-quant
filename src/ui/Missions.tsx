import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import { countResult, judgeCount, judgePoint, judgeTilt, pointResult, prepared } from "../missions/engine";
import { MISSIONS, type Step } from "../missions/missions";
import { stepKey, type Progress } from "../missions/progress";
import { texts, type TextKey } from "../missions/text";
import {
  angles, bloch, countZeros, fromAngles, path, probabilityOfZero, rotationOf, type State, type Vec3,
} from "../sim/qubit";
import { Bars } from "./Bars";
import { Dial } from "./Dial";
import { percent } from "./format";
import type { Scene } from "./scene";
import { fill, t, type Lang } from "./strings";

const SHOTS = 100;

/** ready: the start is shown; guess: blind, waiting; shown: the answer is revealed. */
type Phase = "ready" | "guess" | "shown";
type Outcome = { ok: boolean; mistake?: string; off?: number; zeros?: number };

type Props = {
  lang: Lang;
  progress: Progress;
  setProgress: (next: Progress) => void;
  show: (scene: Scene) => void;
  /** Lets the player tap the sphere to place a guess. */
  onPick: (handler: ((v: Vec3) => void) | null) => void;
};

export function Missions({ lang, progress, setProgress, show, onPick }: Props) {
  // Counts "Next" and "Try again": it remounts the question and moves focus to it.
  const [round, setRound] = useState(0);
  const { mission, step, misses, done } = progress;
  const current = MISSIONS[mission]!;
  const item = current.steps[step]!;
  const key = stepKey(mission, step);
  const say = (name: string, values: Record<string, string | number> = {}) =>
    fill(texts[lang][name as TextKey] ?? "", values);

  const goTo = (m: number, s: number) => setProgress({ ...progress, mission: m, step: s, back: undefined });
  const move = (m: number, s: number) => {
    setRound(round + 1);
    goTo(m, s);
  };

  // Coming back from the free lab or a reload does not skip the step back after a miss.
  useLayoutEffect(() => {
    if (progress.back) goTo(mission, step - 1);
  }, []);
  const lastStep = step + 1 === current.steps.length;
  const lastMission = mission + 1 === MISSIONS.length;

  const answered = (ok: boolean) => {
    if (!ok) {
      const next = { ...misses, [key]: (misses[key] ?? 0) + 1 };
      if (item.kind !== "choice") return setProgress({ ...progress, misses: next });
      // The experiment before it gets a new case too.
      const before = stepKey(mission, step - 1);
      setProgress({ ...progress, misses: { ...next, [before]: (misses[before] ?? 0) + 1 }, back: true });
    } else if (lastStep && !done.includes(current.id)) setProgress({ ...progress, done: [...done, current.id] });
  };

  return (
    <>
      <nav class="row" aria-label={t(lang, "missions")}>
        {MISSIONS.map((m, i) => (
          <button key={m.id} class="tab" aria-current={i === mission ? "step" : undefined}
            aria-label={`${t(lang, "missionName", { n: i + 1, title: say(`${m.id}.title`) })}${done.includes(m.id) ? `, ${t(lang, "completed")}` : ""}`}
            onClick={() => {
              if (i === mission) return;
              setRound(0); // Focus stays on the tab.
              goTo(i, 0);
            }}>
            {i + 1}{done.includes(m.id) && " ✓"}
          </button>
        ))}
      </nav>
      <section>
        <h2>{say(`${current.id}.title`)}</h2>
        <p class="help">{say(`${current.id}.story`)}</p>
        <p class="help">{t(lang, "stepOf", { n: step + 1, total: current.steps.length })}</p>
      </section>
      {/* The key resets all answers when the question changes or is retried. */}
      <StepView
        key={`${key}-${round}`}
        focus={round > 0}
        lang={lang}
        step={item}
        attempt={misses[key] ?? 0}
        say={say}
        show={show}
        onPick={onPick}
        onAnswer={answered}
        // A two-way question cannot just be flipped: a miss goes back to the experiment before it.
        onRetry={() => move(mission, item.kind === "choice" ? step - 1 : step)}
        onNext={() => (lastStep ? move((mission + 1) % MISSIONS.length, 0) : move(mission, step + 1))}
        lastStep={lastStep}
        lastMission={lastMission}
        allDone={done.length === MISSIONS.length}
      />
    </>
  );
}

type StepProps = Pick<Props, "lang" | "show" | "onPick"> & {
  step: Step;
  attempt: number;
  say: (key: string, values?: Record<string, string | number>) => string;
  focus: boolean;
  onAnswer: (ok: boolean) => void;
  onRetry: () => void;
  onNext: () => void;
  lastStep: boolean;
  lastMission: boolean;
  allDone: boolean;
};

function describe(lang: Lang, state: State) {
  const { theta, phi } = angles(bloch(state));
  return t(lang, phi === null ? "statePole" : "stateText", { theta: Math.round(theta), phi: Math.round(phi ?? 0) % 360 });
}

function StepView({
  lang, step, attempt, say, show, onPick, focus, onAnswer, onRetry, onNext, lastStep, lastMission, allDone,
}: StepProps) {
  const [phase, setPhase] = useState<Phase>(step.kind === "point" ? "ready" : "guess");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [answer, setAnswer] = useState("");
  const [theta, setTheta] = useState(0);
  const [phi, setPhi] = useState(0);
  const [placed, setPlaced] = useState(false);
  const [depth, setDepth] = useState<"i" | "p" | "m">("i");
  const result = useRef<HTMLDivElement>(null);
  const question = useRef<HTMLParagraphElement>(null);
  const firstSlider = useRef<HTMLInputElement>(null);
  const lock = useRef<HTMLButtonElement>(null);

  // Cases differ between steps, so each kind reads its own list.
  // Fixed when the question appears, so a miss does not swap the case under the answer.
  const [at] = useState(attempt % step.cases.length);
  const countCase = step.kind === "count" ? step.cases[at]! : null;
  const pointCase = step.kind === "point" ? step.cases[at]! : null;
  const zerosWanted = step.kind === "tilt" ? step.cases[at]!.zeros : 0;

  const start: State = useMemo(() => {
    if (countCase) return prepared(countCase.start);
    if (pointCase) return prepared(pointCase.start);
    if (step.kind === "choice") return prepared(step.cases[at]!.start);
    return prepared([0, 0]);
  }, []);

  const startPath = useMemo(() => [bloch(start)], [start]);
  const revealPath = useMemo(() => {
    if (pointCase) return path(start, pointCase.gate);
    if (countCase?.gates.length) return path(start, countCase.gates[0]!);
    return startPath;
  }, []);
  const tiltPath = useMemo(() => [bloch(fromAngles(theta, 0))], [theta]);
  const guess = useMemo(() => bloch(fromAngles(theta, phi)), [theta, phi]);
  const axis = useMemo(() => {
    const gate = pointCase?.gate ?? countCase?.gates[0];
    return gate ? rotationOf(gate).axis : null;
  }, []);

  useEffect(() => {
    if (step.kind === "tilt") return show({ path: tiltPath });
    const revealed = phase === "shown";
    show({
      path: revealed ? revealPath : startPath,
      trail: revealed,
      hidden: step.kind === "point" && phase === "guess",
      ghost: step.kind === "point" && phase !== "ready" && placed ? guess : null,
      axis,
    });
  }, [phase, guess, placed, tiltPath]);

  // A tap on the sphere places the guess.
  useEffect(() => {
    if (step.kind !== "point" || phase !== "guess") return;
    onPick(([x, y, z]) => {
      setTheta(Math.round((Math.atan2(Math.hypot(x, y), z) * 180) / Math.PI));
      setPhi(Math.round((Math.atan2(y, x) * 180) / Math.PI + 360) % 360);
      setPlaced(true);
    });
    return () => onPick(null);
  }, [phase]);

  // Keyboard and screen reader users stay where the action is.
  useEffect(() => {
    if (focus) question.current?.focus();
  }, []);
  useEffect(() => {
    if (step.kind !== "point" || phase !== "guess") return;
    firstSlider.current?.focus({ preventScroll: true });
    lock.current?.scrollIntoView({ block: "nearest" }); // Brings both sliders into view on a phone.
  }, [phase]);
  useEffect(() => {
    if (!outcome) return;
    result.current?.focus({ preventScroll: true });
    result.current?.scrollIntoView({ block: "nearest" });
  }, [outcome]);

  const reveal = (value: Outcome) => {
    setOutcome(value);
    setPhase("shown");
    onAnswer(value.ok);
  };

  const check = (choice?: "same" | "different") => {
    if (countCase) {
      const judged = judgeCount(countCase, Number(answer), step.kind === "count" && step.formulaHints);
      reveal({ ...judged, zeros: countZeros(countResult(countCase), SHOTS, Math.random) });
    } else if (pointCase) {
      reveal(judgePoint(pointCase, guess));
    } else if (step.kind === "tilt") {
      reveal({ ok: judgeTilt(zerosWanted, theta), zeros: countZeros(fromAngles(theta, 0), SHOTS, Math.random) });
    } else if (step.kind === "choice") {
      reveal({ ok: choice === step.correct });
    }
  };

  const gate = pointCase?.gate;
  const values = {
    theta: countCase?.start[0] ?? 0,
    zeros: zerosWanted,
    angle: gate && "angle" in gate ? gate.angle : 0,
  };

  const feedback = () => {
    const own = say(`${step.id}.fb.${outcome?.mistake ?? "other"}`);
    const prefix = step.kind === "point" ? "point" : step.id;
    return own || say(`${prefix}.fb.${outcome?.mistake ?? "other"}`) || say(`${prefix}.fb.other`);
  };

  const final = pointCase ? pointResult(pointCase) : countCase ? countResult(countCase) : fromAngles(theta, 0);

  return (
    <section>
      <p class="ask" ref={question} tabIndex={-1}>{say(`${step.id}.ask`, values)}</p>
      {(countCase || pointCase) && (
        <p class="help">
          {t(lang, "start", { state: describe(lang, start) })}
          {gate && ` ${t(lang, gate.name === "x" ? "rodX" : gate.name === "h" ? "rodH" : "rodZ")}`}
          {countCase?.gates.length ? ` ${t(lang, "rodH")}` : ""}
        </p>
      )}

      {(step.id === "turn" || step.id === "reveal") && (
        <>
          <p class="help">{t(lang, phase === "shown" ? "after" : "before")}</p>
          <div class="row">
            <Dial name="|0⟩" value={(phase === "shown" ? final : start)[0]} />
            <Dial name="|1⟩" value={(phase === "shown" ? final : start)[1]} />
          </div>
        </>
      )}

      {step.kind === "point" && phase === "ready" && (
        <button class="primary" onClick={() => setPhase("guess")}>{t(lang, "hideArrow")}</button>
      )}

      {step.kind === "point" && phase === "guess" && (
        <>
          <p class="help">{t(lang, "placeGuess")}</p>
          <label>
            {t(lang, "theta")}: {theta}°
            <input type="range" min="0" max="180" value={theta} ref={firstSlider}
              onInput={(e) => { setTheta(Number(e.currentTarget.value)); setPlaced(true); }} />
          </label>
          <label>
            {t(lang, "phi")}: {phi}°
            <input type="range" min="0" max="359" value={phi}
              onInput={(e) => { setPhi(Number(e.currentTarget.value)); setPlaced(true); }} />
          </label>
          <button class="primary" ref={lock} disabled={!placed} onClick={() => check()}>{t(lang, "lockIn")}</button>
        </>
      )}

      {step.kind === "count" && phase === "guess" && (
        <form class="row" onSubmit={(e) => { e.preventDefault(); if (answer !== "") check(); }}>
          <input type="number" min="0" max="100" step="1" required inputMode="numeric" value={answer}
            aria-label={t(lang, "zerosLabel")} placeholder="0–100" onInput={(e) => setAnswer(e.currentTarget.value)} />
          <button class="primary" type="submit" disabled={answer === ""}>{t(lang, "lockIn")}</button>
        </form>
      )}

      {step.kind === "tilt" && phase === "guess" && (
        <>
          <label>
            {t(lang, "theta")}: {theta}°
            <input type="range" min="0" max="180" value={theta} onInput={(e) => setTheta(Number(e.currentTarget.value))} />
          </label>
          <button class="primary" onClick={() => check()}>{t(lang, "lockIn")}</button>
        </>
      )}

      {step.kind === "choice" && phase === "guess" && (
        <div class="row">
          <button class="primary" onClick={() => check("same")}>{t(lang, "sameState")}</button>
          <button class="primary" onClick={() => check("different")}>{t(lang, "differentState")}</button>
        </div>
      )}

      <div aria-live="polite" class="result" ref={result} tabIndex={-1}>
        {outcome && (
          <>
            <p class={outcome.ok ? "verdict good" : "verdict bad"}>{t(lang, outcome.ok ? "right" : "notYet")}</p>
            {step.kind === "point" && <p>{t(lang, "offBy", { off: outcome.off ?? 0 })}</p>}
            {(step.kind === "count" || step.kind === "tilt") && (
              <>
                <p>{t(lang, "exact", { p: percent(probabilityOfZero(final)) })}</p>
                <Bars zeros={outcome.zeros!} shots={SHOTS} />
              </>
            )}
            {!outcome.ok && <p>{feedback()}</p>}
            <div class="row depth">
              {(["i", "p", "m"] as const).map((d) => (
                <button key={d} aria-pressed={depth === d} onClick={() => setDepth(d)}>
                  {t(lang, d === "i" ? "intuition" : d === "p" ? "precise" : "math")}
                </button>
              ))}
            </div>
            <p class="explain">{say(`${step.id}.${depth}`)}</p>
            {outcome.ok && lastStep && allDone && <p class="note">{t(lang, "allDone")}</p>}
            {outcome.ok ? (
              <button class="primary" onClick={onNext}>
                {t(lang, !lastStep ? "nextStep" : lastMission ? "startAgain" : "nextMission")}
              </button>
            ) : (
              <button class="primary" onClick={onRetry}>{t(lang, "tryAgain")}</button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
