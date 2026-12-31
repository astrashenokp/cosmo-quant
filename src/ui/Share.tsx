import { useState } from "preact/hooks";
import { taskLink } from "../course/share";
import { t, type Lang } from "./strings";

export function Share({ lang, id }: { lang: Lang; id: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  const link = taskLink(location.href, id);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setState("copied");
    } catch {
      setState("manual"); // no permission or an insecure page: let the player copy it
    }
  };
  return (
    <div class="share">
      <button onClick={copy}>{t(lang, "challengeFriend")}</button>
      <p class="help" aria-live="polite">{state === "copied" && t(lang, "linkCopied")}{state === "manual" && t(lang, "copyThis")}</p>
      {state === "manual" && (
        <input class="link-box" readOnly value={link} aria-label={t(lang, "copyThis")} onFocus={(e) => e.currentTarget.select()} />
      )}
    </div>
  );
}
