import { useEffect, useRef } from "preact/hooks";
import {
  MIN_KEY, NIGHTS, QUBITS, RANDOM_CHECKS, checkBit, checkRandom, compareBases, decide, kept, passes, proceed,
  slipChance, won, type Call, type Game, type Verdict,
} from "../course/bb84";
import type { Task } from "../course/task";
import { percent } from "./format";
import { Strip, Tally } from "./Strip";
import { Stuck } from "./Stuck";
import { t, type Lang } from "./strings";

const RESULT = {
  caught: "nightCaught", "no-evidence": "nightNoEvidence", "ignored-evidence": "nightIgnored", "too-early": "nightTooEarly",
  "spent-key": "nightSpent", clean: "nightClean", "clean-but-spied": "nightCleanSpied",
} as const satisfies Record<Verdict, string>;

type Props = {
  lang: Lang;
  task: Task;
  /** Held by App, so that leaving the page does not lose the nights played. */
  game: Game;
  setGame: (game: Game) => void;
  onSolved: () => void;
};

/** "Three nights on the line". The rules live in course/bb84.ts; this only shows them. */
export function SpyGame({ lang, task, game, setGame, onSolved }: Props) {
  const { qubits, compared, checked, verdict, night } = game;
  const slips = percent(slipChance(checked.length));
  const result = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // The keyboard and the eyes follow the verdict, and then the new night.
  useEffect(() => {
    if (verdict) result.current?.focus();
  }, [verdict]);
  useEffect(() => {
    if (moved.current && !verdict) title.current?.focus();
    moved.current = false;
  }, [game]);

  const call = (choice: Call) => {
    const next = decide(game, choice);
    setGame(next);
    if (won(next)) onSolved();
  };

  return (
    <>
      <h3 ref={title} tabIndex={-1}>{t(lang, "gameName")}. {t(lang, "nightN", { n: night + 1, total: NIGHTS })}</h3>
      <p class="ask">{task.ask[lang]}</p>
      <div class="row">
        <button class="primary" aria-disabled={compared} onClick={() => setGame(compareBases(game))}>{t(lang, "compare")}</button>
      </div>
      <p aria-live="polite">{compared && t(lang, "sameBasis", { k: kept(qubits).length, n: QUBITS })}</p>
      {compared && (
        <>
          <Tally lang={lang} qubits={qubits} checked={checked} />
          <p class="help">{t(lang, "slips", { n: checked.length, x: slips })}</p>
          <meter min="0" max="1" value={slipChance(checked.length)} aria-label={t(lang, "slipMeter")}>{slips}</meter>
          <div class="row">
            <button aria-disabled={verdict !== null} onClick={() => setGame(checkRandom(game, RANDOM_CHECKS, Math.random))}>
              {t(lang, "checkRandom", { n: RANDOM_CHECKS })}
            </button>
          </div>
        </>
      )}
      <Strip lang={lang} qubits={qubits} compared={compared} checked={checked} hideDropped locked={verdict !== null}
        onCheck={(i) => setGame(checkBit(game, i))} />
      {compared && (
        <div class="row">
          <button class="primary" aria-disabled={verdict !== null} onClick={() => call("spy")}>{t(lang, "callSpy")}</button>
          <button class="primary" aria-disabled={verdict !== null} onClick={() => call("clean")}>{t(lang, "callClean")}</button>
        </div>
      )}
      {verdict && (
        <div ref={result} tabIndex={-1} role="status">
          <p class={passes(verdict) ? "good" : "bad"}><strong>{t(lang, RESULT[verdict], { x: slips, k: MIN_KEY })}</strong></p>
          {won(game) && <p class="note">{t(lang, "gameWon")}</p>}
          <button class="primary" onClick={() => { moved.current = true; setGame(proceed(game, Math.random)); }}>
            {t(lang, won(game) ? "playAgain" : passes(verdict) ? "nextNight" : "restartNights")}
          </button>
        </div>
      )}
      <details class="stuck">
        <summary>{t(lang, "showMath")}</summary>
        <p>{task.solution[lang]}</p>
      </details>
      <Stuck lang={lang} />
    </>
  );
}
