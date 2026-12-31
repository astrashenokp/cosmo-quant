const en = {
  title: "Qubit lab",
  tagline: "Turn it. Apply a gate. Watch where it goes.",
  sphere: "3D qubit sphere. Drag or use the arrow keys to turn the view.",
  resetView: "Reset view",
  noWebgl: "3D is not available right now. The State panel describes the qubit.",
  gates: "Gates",
  prepare: "Prepare a state",
  theta: "Tilt from |0⟩ (θ)",
  phi: "Turn around the |0⟩–|1⟩ axis (φ)",
  reset: "Back to |0⟩",
  measure: "Measure once",
  shots: "100 shots",
  chance: "Chance of 0",
  state: "State",
  stateText: "θ = {theta}° from |0⟩; φ = {phi}° around the |0⟩–|1⟩ axis, counted from the |+⟩ side",
  statePole: "θ = {theta}° from |0⟩",
  phaseOf: "Amplitudes of |0⟩ and |1⟩",
  dialsHelp: "Circle radius is the size of each amplitude (its square is the chance); the hand is its phase. Only the difference between the two hands can affect results.",
  result: "Shot {n}: measured {r}. The qubit is now |{r}⟩.",
  tally: "Run {n}. Zeros: {zeros}, ones: {ones}. Each shot used a new qubit prepared in this same state.",
  language: "Українською",
  unmoved: "The arrow did not move: it lies on this gate's axis of rotation.",
  noPhi: "At |0⟩ and |1⟩ there is no φ to choose.",
};

type Key = keyof typeof en;

const uk: Record<Key, string> = {
  title: "Лабораторія кубіта",
  tagline: "Поверни. Застосуй вентиль. Дивись, куди піде стрілка.",
  sphere: "3D-сфера кубіта. Тягни мишею або стрілками клавіатури, щоб повернути вигляд.",
  resetView: "Скинути вигляд",
  noWebgl: "3D зараз недоступне. Стан кубіта описано в панелі «Стан».",
  gates: "Вентилі",
  prepare: "Приготувати стан",
  theta: "Нахил від |0⟩ (θ)",
  phi: "Поворот навколо осі |0⟩–|1⟩ (φ)",
  reset: "Назад до |0⟩",
  measure: "Виміряти раз",
  shots: "100 запусків",
  chance: "Ймовірність 0",
  state: "Стан",
  stateText: "θ = {theta}° від |0⟩; φ = {phi}° навколо осі |0⟩–|1⟩, відлік від боку |+⟩",
  statePole: "θ = {theta}° від |0⟩",
  phaseOf: "Амплітуди |0⟩ та |1⟩",
  dialsHelp: "Радіус круга показує модуль амплітуди (його квадрат дорівнює ймовірності), стрілка показує її фазу. На результати може впливати лише різниця фаз між стрілками.",
  result: "Запуск {n}: випало {r}. Тепер кубіт у стані |{r}⟩.",
  tally: "Серія {n}. Нулів: {zeros}, одиниць: {ones}. Кожен запуск: новий кубіт, приготований у цьому самому стані.",
  language: "In English",
  unmoved: "Стрілка не зрушила: вона лежить на осі повороту цього вентиля.",
  noPhi: "У |0⟩ та |1⟩ кута φ немає.",
};

export const strings = { en, uk };
export type Lang = keyof typeof strings;

export const t = (lang: Lang, key: Key, values: Record<string, string | number> = {}) =>
  strings[lang][key].replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ""));
