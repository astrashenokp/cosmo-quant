import { useEffect, useRef, useState } from "preact/hooks";
import type { ThreeSphere } from "../render/ThreeSphere";
import {
  ZERO, angles, apply, bloch, countZeros, fromAngles, measure, path, probabilityOfZero,
  type Complex, type Gate, type State, type Vec3,
} from "../sim/qubit";
import { percent } from "./format";
import { t, type Lang } from "./strings";

const GATES = ["x", "y", "z", "h", "s"] as const;
const SHOTS = 100;

type Note =
  | { kind: "result"; r: 0 | 1; n: number }
  | { kind: "tally"; zeros: number; n: number }
  | { kind: "unmoved"; n: number }
  | null;

const savedLang = (): Lang => {
  try {
    const saved = localStorage.getItem("qubit-lab:lang");
    if (saved === "en" || saved === "uk") return saved;
  } catch { /* storage can be blocked */ }
  return navigator.language.startsWith("uk") ? "uk" : "en";
};

/** A part of the state: circle size is its magnitude, the hand is its phase. */
function Dial({ name, value: [re, im] }: { name: string; value: Complex }) {
  const size = Math.hypot(re, im);
  const phase = Math.atan2(im, re);
  const r = 26 * size;
  return (
    <figure class="dial">
      <svg viewBox="-30 -30 60 60" aria-hidden="true">
        <circle r="26" class="dial-ring" />
        {size > 1e-9 && (
          <>
            <circle r={r} class="dial-fill" />
            <line x2={r * Math.cos(phase)} y2={-r * Math.sin(phase)} class="dial-hand" />
          </>
        )}
      </svg>
      <figcaption>
        {name} · {size.toFixed(2)}
        {size > 1e-9 && ` · ${Math.round(((phase * 180) / Math.PI + 360) % 360) % 360}°`}
      </figcaption>
    </figure>
  );
}

export function App() {
  const [lang, setLang] = useState<Lang>(savedLang);
  const [state, setState] = useState<State>(ZERO);
  const [note, setNote] = useState<Note>(null);
  const [noWebgl, setNoWebgl] = useState(false);
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const [announced, setAnnounced] = useState("");
  const count = useRef({ shot: 0, series: 0, hint: 0 });
  const chosenPhi = useRef(0);
  const noteBox = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const sphere = useRef<ThreeSphere | null>(null);
  const move = useRef<{ points: Vec3[]; trail: boolean }>({ points: [bloch(ZERO)], trail: false });

  useEffect(() => {
    let gone = false;
    import("../render/ThreeSphere")
      .then(({ ThreeSphere }) => {
        if (gone) return;
        sphere.current = new ThreeSphere(host.current!, setLost);
        setReady(true);
      })
      .catch(() => setNoWebgl(true));
    return () => {
      gone = true;
      sphere.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (ready) sphere.current!.show(move.current.points, { trail: move.current.trail });
  }, [ready, state]);

  useEffect(() => {
    sphere.current?.setDescription(t(lang, "sphere"));
  }, [ready, lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t(lang, "title");
    try {
      localStorage.setItem("qubit-lab:lang", lang);
    } catch { /* storage can be blocked */ }
  }, [lang]);

  const go = (next: State, points: Vec3[] = [bloch(next)], trail = false) => {
    move.current = { points, trail };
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
      <header>
        <div>
          <h1>{t(lang, "title")}</h1>
          <p>{t(lang, "tagline")}</p>
        </div>
        <button lang={lang === "en" ? "uk" : "en"} onClick={() => setLang(lang === "en" ? "uk" : "en")}>
          {t(lang, "language")}
        </button>
      </header>

      <main>
        <section class="stage">
          <div class="canvas" ref={host} />
          {noWebgl || lost ? (
            <p class="fallback">{t(lang, "noWebgl")}</p>
          ) : (
            <button class="reset-view" onClick={() => sphere.current?.resetView()}>{t(lang, "resetView")}</button>
          )}
        </section>

        <aside>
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
                  {[note.zeros, SHOTS - note.zeros].map((count, bit) => (
                    <div class="bar" key={bit}>
                      <span>{bit}</span>
                      <progress max={SHOTS} value={count} />
                      <span>{count}</span>
                    </div>
                  ))}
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
        </aside>
      </main>
    </>
  );
}
