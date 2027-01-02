import { useEffect, useRef, useState } from "preact/hooks";
import { KET_NAMES, type Ket } from "../course/autopilot";
import { PUZZLES, SCREENS, endsOf, flight, isRight, type FirstAnswers, type Puzzle } from "../course/puzzles";
import { toQiskit } from "../course/qiskit";
import { ZERO, bloch } from "../sim/qubit";
import type { Scene } from "./scene";
import { t, type Lang } from "./strings";

/** Only the gate lines: imports and the simulator call would bury the five lines that matter. */
const lines = ({ circuit }: Puzzle) =>
  toQiskit(ZERO, circuit, 1).split("\n").filter((line) => line.startsWith("qc."))
    // `toQiskit` measures at the end when the circuit does not; a puzzle asks before any such measurement.
    .slice(0, circuit.length).join("\n");

type Props = {
  lang: Lang;
  /** Which screen; `SCREENS.length` is the score. Held by App, like the answers. */
  at: number;
  setAt: (at: number) => void;
  first: FirstAnswers;
  setFirst: (first: FirstAnswers) => void;
  /** Whether the sphere may be seen now. */
  setHidden: (hidden: boolean) => void;
  show: (scene: Scene) => void;
  toTopics: () => void;
};

export function Puzzles({ lang, at, setAt, first, setFirst, setHidden, show, toTopics }: Props) {
  const screen = SCREENS[at];
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const [picked, setPicked] = useState<Record<string, Ket[]>>({});
  const result = useRef<HTMLParagraphElement>(null);
  const [checked, setChecked] = useState<string | null>(null);
  // The "Check" button is gone once used: the verdict takes the focus and stays on screen.
  useEffect(() => {
    if (!checked) return;
    // After the sphere has taken its place; on a phone it would otherwise push the verdict away.
    const timer = setTimeout(() => {
      result.current?.focus({ preventScroll: true });
      result.current?.scrollIntoView({ block: "nearest" });
    }, 100);
    return () => clearTimeout(timer);
  }, [checked]);
  // An answer given earlier stays given: only the first one counts.
  const answered = (puzzle: Puzzle) => first[puzzle.id] !== undefined;
  const done = !!screen && screen.puzzles.every(answered);

  useEffect(() => {
    show({ path: [bloch(ZERO)] });
    setPicked({});
    setChecked(null);
    if (moved.current) heading.current?.focus();
    moved.current = true;
  }, [at]);

  useEffect(() => setHidden(!!screen?.hidden && !done), [at, done]);

  const fly = (puzzle: Puzzle) => {
    show({ path: [bloch(ZERO)] });
    const { points } = flight(puzzle, Math.random);
    // A new frame, so that the arrow is back at the start before it moves.
    requestAnimationFrame(() => show({ path: points, trail: true }));
  };

  const pick = (puzzle: Puzzle, ket: Ket) => {
    const now = picked[puzzle.id] ?? [];
    // The same for every puzzle: a different control would tell which one has several ends.
    const next = now.includes(ket) ? now.filter((k) => k !== ket) : [...now, ket];
    setPicked({ ...picked, [puzzle.id]: next });
  };

  const check = (puzzle: Puzzle) => {
    const mine = picked[puzzle.id] ?? [];
    if (!mine.length || answered(puzzle)) return;
    setFirst({ ...first, [puzzle.id]: isRight(puzzle, mine) });
    setChecked(puzzle.id);
    fly(puzzle);
  };

  if (!screen) {
    return (
      <>
        <h3 ref={heading} tabIndex={-1}>{t(lang, "puzzleDone", { n: PUZZLES.filter((p) => first[p.id]).length, total: PUZZLES.length })}</h3>
        <button class="primary" onClick={toTopics}>{t(lang, "toTopics")} →</button>
        <button onClick={() => setAt(0)}>{t(lang, "seeAgain")}</button>
      </>
    );
  }

  const before = SCREENS.slice(0, at).flatMap((s) => s.puzzles).length;

  return (
    <>
      <h3 ref={heading} tabIndex={-1}>{t(lang, "puzzleTitle")}</h3>
      {at === 0 && <p class="ask">{t(lang, "puzzleIntro")}</p>}
      {screen.hidden && !done && <p class="help">{t(lang, "puzzleHidden")}</p>}
      <details class="stuck" open={at === 0}>
        <summary>{t(lang, "gateKey")}</summary>
        {(["keyH", "keyX", "keyZ", "keyS", "keyMeasure"] as const).map((key) => <p key={key} class="help">{t(lang, key)}</p>)}
      </details>
      {screen.puzzles.map((puzzle, i) => {
        const many = endsOf(puzzle).length > 1;
        const mine = picked[puzzle.id] ?? [];
        const given = answered(puzzle);
        const ends = endsOf(puzzle).join(", ");
        return (
          <section key={puzzle.id}>
            <h2>{t(lang, "puzzleN", { n: before + i + 1, total: PUZZLES.length })}</h2>
            <pre>{lines(puzzle)}</pre>
            <div role="group" aria-labelledby={`ask-${puzzle.id}`}>
              <p id={`ask-${puzzle.id}`}>{t(lang, "puzzleAsk")}</p>
              <div class="row">
                {KET_NAMES.map((ket) => (
                  <button key={ket} class="tab" aria-pressed={mine.includes(ket)} aria-disabled={given}
                    onClick={() => given || pick(puzzle, ket)}>{ket}</button>
                ))}
              </div>
            </div>
            {!given && <button class="primary" disabled={!mine.length} onClick={() => check(puzzle)}>{t(lang, "check")}</button>}
            <div aria-live="polite">
              {given && (
                <p class={first[puzzle.id] ? "good" : "bad"} tabIndex={-1} ref={checked === puzzle.id ? result : undefined}>
                  <strong>{t(lang, first[puzzle.id] ? "puzzleRight" : "puzzleWrong")}</strong> {t(lang, many ? "puzzleEndsMany" : "puzzleEnds", { end: ends })}
                </p>
              )}
            </div>
            {given && <button onClick={() => fly(puzzle)}>{t(lang, "flyAgain")}</button>}
          </section>
        );
      })}
      {done && <p class="explain">{screen.note[lang]}</p>}
      <div class="row spread">
        <button class="link" onClick={toTopics}>{t(lang, "skipToTopics")}</button>
        {done && <button class="primary" onClick={() => setAt(at + 1)}>{t(lang, "next")} →</button>}
      </div>
    </>
  );
}
