import { PLACES } from "../course/help";
import { t, type Lang } from "./strings";

/** Where to ask real people. */
export function Stuck({ lang }: { lang: Lang }) {
  return (
    <details class="stuck">
      <summary>{t(lang, "stuck")}</summary>
      <p class="help">{t(lang, "askPeople")}</p>
      <ul>
        {PLACES.map((place) => (
          <li key={place.url}>
            <a href={place.url} target="_blank" rel="noopener noreferrer">{place.name}</a>
            <span class="help"> {place.note[lang]}</span>
          </li>
        ))}
      </ul>
      <p class="help">{t(lang, "outside")}</p>
    </details>
  );
}
