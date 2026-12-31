import { t, type Lang } from "./strings";

export function Code({ lang, code }: { lang: Lang; code: string }) {
  return (
    <details class="stuck">
      <summary>{t(lang, "inQiskit")}</summary>
      <pre tabIndex={0}><code>{code}</code></pre>
    </details>
  );
}
