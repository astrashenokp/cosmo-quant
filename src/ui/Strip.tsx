import { useState } from "preact/hooks";
import { differs, kept, strip, type Basis, type Qubit } from "../course/bb84";
import { t, type Lang } from "./strings";

const BASIS: Record<Basis, string> = { "01": "0/1", pm: "+/−" };

type Props = {
  lang: Lang;
  qubits: readonly Qubit[];
  compared: boolean;
  checked: readonly number[];
  /** Show both notebooks, bits included (the lesson only). */
  notebooks?: boolean;
  /** Leave out the positions where the bases differ. */
  hideDropped?: boolean;
  /** No more checking: unchecked chips say so. */
  locked?: boolean;
  /** Kept chips become buttons that check the bit. */
  onCheck?: (i: number) => void;
};

/** The qubits of one run, in order. */
export function Strip({ lang, qubits, compared, checked, notebooks, hideDropped, locked, onCheck }: Props) {
  return (
    <ul class="strip" aria-label={t(lang, "stripName")}>
      {qubits.map((q, i) => {
        const n = i + 1;
        const values = { i: n, a: BASIS[q.aliceBasis], b: BASIS[q.bobBasis], x: q.aliceBit, y: q.bobBit };
        const same = q.aliceBasis === q.bobBasis;
        const dropped = compared && !same;
        const shown = checked.includes(i);
        const mismatch = shown && differs(q);
        const label = notebooks
          ? `${t(lang, "chipNote", values)}${dropped ? ` ${t(lang, "chipDropped", values)}` : ""}`
          : !compared ? t(lang, "chipWaiting", values)
          : dropped ? t(lang, "chipDropped", values)
          : shown ? t(lang, mismatch ? "chipMismatch" : "chipMatch", values)
          : t(lang, locked ? "chipLocked" : "chipKept", values);
        if (hideDropped && dropped) return null;
        const face = notebooks ? (
          <>
            <small>{n}</small>
            <span>{t(lang, "aliceShort")} {values.a} · {q.aliceBit}</span>
            <span>{t(lang, "bobShort")} {values.b} · {q.bobBit}</span>
          </>
        ) : (
          <>
            <small>{n}</small>
            <span>{!compared ? "?" : dropped ? `${values.a} ≠ ${values.b}` : values.a}</span>
            {compared && same && <span>{shown ? `${q.aliceBit} ${mismatch ? "≠" : "="} ${q.bobBit}` : "•"}</span>}
          </>
        );
        const look = `chip${dropped ? " dropped" : ""}${mismatch ? " mismatch" : ""}`;
        return (
          <li key={i}>
            {onCheck && compared && same ? (
              // Stays focusable once checked, so the keyboard does not lose its place.
              <button type="button" class={look} aria-label={label} aria-disabled={shown || locked} onClick={() => onCheck(i)}>{face}</button>
            ) : (
              <div class={look}>
                <span class="sr-only">{label}</span>
                <span class="face" aria-hidden="true">{face}</span>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function Tally({ lang, qubits, checked }: { lang: Lang; qubits: readonly Qubit[]; checked: readonly number[] }) {
  return (
    <p class="numbers" aria-live="polite">
      {t(lang, "checkTally", {
        c: checked.length,
        d: checked.filter((i) => differs(qubits[i]!)).length,
        k: kept(qubits).length - checked.length,
      })}
    </p>
  );
}

const LENGTH = 8;

/** Eight qubits to try the idea of a lesson step on. */
export function LessonStrip({ lang, mode }: { lang: Lang; mode: "compare" | "check" }) {
  const eve = mode === "check";
  const [qubits, setQubits] = useState(() => strip(LENGTH, eve, Math.random));
  const [compared, setCompared] = useState(false);
  const [checked, setChecked] = useState<number[]>([]);
  const matching = kept(qubits);
  const key = (bit: "aliceBit" | "bobBit") => matching.map((i) => qubits[i]![bit]).join("") || "–";

  return (
    <div class="play">
      <Strip lang={lang} qubits={qubits} compared={compared} checked={checked} notebooks={mode === "compare"}
        onCheck={mode === "check" ? (i) => checked.includes(i) || setChecked([...checked, i]) : undefined} />
      <div class="row">
        <button class="primary" aria-disabled={compared} onClick={() => setCompared(true)}>{t(lang, "compare")}</button>
        <button onClick={() => { setQubits(strip(LENGTH, eve, Math.random)); setCompared(false); setChecked([]); }}>
          {t(lang, "newQubits")}
        </button>
      </div>
      <div aria-live="polite">
        {compared && <p>{t(lang, "sameBasis", { k: matching.length, n: LENGTH })}</p>}
        {compared && mode === "compare" && <p class="numbers">{t(lang, "bothKeys", { a: key("aliceBit"), b: key("bobBit") })}</p>}
      </div>
      {compared && mode === "check" && <Tally lang={lang} qubits={qubits} checked={checked} />}
    </div>
  );
}
