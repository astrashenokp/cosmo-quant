import { useEffect, useRef, useState } from "preact/hooks";
import {
  ZERO, angles, apply, bloch, countZeros, fromAngles, measure, path, probabilityOfZero,
  type Gate, type State, type Vec3,
} from "../sim/qubit";
import { Bars } from "./Bars";
import { Dial } from "./Dial";
import { percent } from "./format";
import type { Scene } from "./scene";
import { t, type Lang } from "./strings";

const GATES = ["x", "y", "z", "h", "s"] as const;
const SHOTS = 100;

type Note =
  | { kind: "result"; r: 0 | 1; n: number }
  | { kind: "tally"; zeros: number; n: number }
  | { kind: "unmoved"; n: number }
  | null;

/** Free play: any gate, any state, everything visible. */
export function Lab({ lang, show }: { lang: Lang; show: (scene: Scene) => void }) {
  const [state, setState] = useState<State>(ZERO);
  const [note, setNote] = useState<Note>(null);
  const [announced, setAnnounced] = useState("");
  const count = useRef({ shot: 0, series: 0, hint: 0 });
  const chosenPhi = useRef(0);
  const noteBox = useRef<HTMLDivElement>(null);

  useEffect(() => {
    show({ path: [bloch(ZERO)] });
  }, []);

  const go = (next: State, points: Vec3[] = [bloch(next)], trail = false) => {
    show({ path: points, trail });
    setState(next);
    setNote(null);
  };

  useEffect(() => {
    // Only when a note appears: clearing one must not move the page.
    if (note) noteBox.current?.scrollIntoView({ block: "nearest" });
  }, [note]);

  const gate = (g: Gate) => {
    const next = apply(state, g);
    const unmoved = bloch(next).every((v, i) => Math.abs(v - bloch(state)[i]!) < 1e-9);
    go(next, path(state, g), true);
    if (unmoved) setNote({ kind: "unmoved", n: ++count.current.hint });
  };

  const measureOnce = () => {
    const { result, after } = measure(state, Math.random);
    go(after);
    setNote({ kind: "result", r: result, n: ++count.current.shot });
  };

  const { theta, phi } = angles(bloch(state));
  const chance = probabilityOfZero(state);
  // At the poles phi is undefined; keep the last one so the slider does not lose it.
  if (phi !== null) chosenPhi.current = phi;
  const shownPhi = Math.round(chosenPhi.current) % 360;
  const described = t(lang, phi === null ? "statePole" : "stateText", { theta: Math.round(theta), phi: shownPhi });

  const slide = (nextTheta: number, nextPhi: number) => {
    chosenPhi.current = nextPhi;
    go(fromAngles(nextTheta, nextPhi));
  };

  const summary = `${t(lang, "chance")}: ${percent(chance)}. ${described}`;
  // Screen readers hear the new state once it settles, not on every slider step.
  useEffect(() => {
    const timer = setTimeout(() => setAnnounced(summary), 500);
    return () => clearTimeout(timer);
  }, [summary]);

  return (
    <>
      <section>
        <h2>{t(lang, "gates")}</h2>
        <div class="row">
          {GATES.map((name) => (
            <button class="gate" key={name} onClick={() => gate({ name })}>{name.toUpperCase()}</button>
          ))}
        </div>
        <div class="row">
          <button onClick={measureOnce}>{t(lang, "measure")}</button>
          <button onClick={() => setNote({ kind: "tally", zeros: countZeros(state, SHOTS, Math.random), n: ++count.current.series })}>
            {t(lang, "shots")}
          </button>
          <button onClick={() => { chosenPhi.current = 0; go(ZERO); }}>{t(lang, "reset")}</button>
        </div>
        <div aria-live="polite" ref={noteBox}>
          {note?.kind === "unmoved" && <p class="note" key={note.n}>{t(lang, "unmoved")}</p>}
          {note?.kind === "result" && <p class="note" key={note.n}>{t(lang, "result", { r: note.r, n: note.n })}</p>}
          {note?.kind === "tally" && (
            <>
              <p class="note" key={note.n}>{t(lang, "tally", { zeros: note.zeros, ones: SHOTS - note.zeros, n: note.n })}</p>
              <Bars key={note.n} zeros={note.zeros} shots={SHOTS} />
            </>
          )}
        </div>
      </section>

      <section>
        <h2>{t(lang, "state")}</h2>
        <p class="big">{t(lang, "chance")}: {percent(chance)}</p>
        <p>{described}</p>
        <p class="sr-only" role="status">{announced}</p>
      </section>

      <section>
        <h2>{t(lang, "phaseOf")}</h2>
        <div class="row">
          <Dial name="|0⟩" value={state[0]} />
          <Dial name="|1⟩" value={state[1]} />
        </div>
        <p class="help">{t(lang, "dialsHelp")}</p>
      </section>

      <section>
        <h2>{t(lang, "prepare")}</h2>
        <label>
          {t(lang, "theta")}: {Math.round(theta)}°
          <input type="range" min="0" max="180" value={Math.round(theta)}
            onInput={(e) => slide(Number(e.currentTarget.value), shownPhi)} />
        </label>
        <label>
          {t(lang, "phi")}: {shownPhi}°
          <input type="range" min="0" max="359" value={shownPhi} disabled={phi === null}
            onInput={(e) => slide(theta, Number(e.currentTarget.value))} />
        </label>
        {phi === null && <p class="help">{t(lang, "noPhi")}</p>}
      </section>
    </>
  );
}
