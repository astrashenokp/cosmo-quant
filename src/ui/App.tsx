import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import { parseProgress } from "../missions/progress";
import type { ThreeSphere } from "../render/ThreeSphere";
import type { Vec3 } from "../sim/qubit";
import { Lab } from "./Lab";
import { Missions } from "./Missions";
import type { Scene } from "./scene";
import { t, type Lang } from "./strings";

const savedLang = (): Lang => {
  try {
    const saved = localStorage.getItem("qubit-lab:lang");
    if (saved === "en" || saved === "uk") return saved;
  } catch { /* storage can be blocked */ }
  return navigator.language.startsWith("uk") ? "uk" : "en";
};

const savedProgress = () => {
  try {
    return parseProgress(localStorage.getItem("qubit-lab:progress"));
  } catch {
    return parseProgress(null);
  }
};

export function App() {
  // Held here so that visiting the free lab does not lose the player's place.
  const [progress, setProgress] = useState(savedProgress);
  const [lang, setLang] = useState<Lang>(savedLang);
  const [mode, setMode] = useState<"missions" | "lab">("missions");
  const [scene, setScene] = useState<Scene>({ path: [[0, 0, 1]] });
  const [noWebgl, setNoWebgl] = useState(false);
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const sphere = useRef<ThreeSphere | null>(null);
  const pick = useRef<((v: Vec3) => void) | null>(null);
  const onPick = useCallback((handler: ((v: Vec3) => void) | null) => {
    pick.current = handler;
  }, []);

  useEffect(() => {
    let gone = false;
    import("../render/ThreeSphere")
      .then(({ ThreeSphere }) => {
        if (gone) return;
        sphere.current = new ThreeSphere(host.current!, setLost, (v) => pick.current?.(v));
        setReady(true);
      })
      .catch(() => setNoWebgl(true));
    return () => {
      gone = true;
      sphere.current?.dispose();
    };
  }, []);

  // The arrow moves only when the path changes; guesses and axes update in place.
  useEffect(() => {
    sphere.current?.setMarks(scene);
  }, [ready, scene.hidden, scene.ghost, scene.axis]);

  useEffect(() => {
    sphere.current?.show(scene.path, { trail: scene.trail ?? false });
  }, [ready, scene.path]);

  useEffect(() => {
    sphere.current?.setDescription(t(lang, "sphere"));
  }, [ready, lang]);

  useEffect(() => {
    try {
      localStorage.setItem("qubit-lab:progress", JSON.stringify(progress));
    } catch { /* storage can be blocked */ }
  }, [progress]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t(lang, "title");
    try {
      localStorage.setItem("qubit-lab:lang", lang);
    } catch { /* storage can be blocked */ }
  }, [lang]);

  return (
    <>
      <header>
        <div>
          <h1>{t(lang, "title")}</h1>
          <p>{t(lang, "tagline")}</p>
        </div>
        <div class="row header-actions">
          <button aria-pressed={mode === "missions"} onClick={() => setMode("missions")}>{t(lang, "missions")}</button>
          <button aria-pressed={mode === "lab"} onClick={() => setMode("lab")}>{t(lang, "freeLab")}</button>
          <button lang={lang === "en" ? "uk" : "en"} onClick={() => setLang(lang === "en" ? "uk" : "en")}>
            {t(lang, "language")}
          </button>
        </div>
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
          {mode === "missions" ? (
            <Missions lang={lang} progress={progress} setProgress={setProgress} show={setScene} onPick={onPick} />
          ) : (
            <Lab lang={lang} show={setScene} />
          )}
        </aside>
      </main>
    </>
  );
}
