// Topic "Sphere and phase".
// Practice tasks are adapted from QWorld Silver (Maksim Dimitrijev), CC BY 4.0, and from Hughes et al.,
// "Quantum Computing for the Quantum Curious" (Springer 2021), section 6.8, CC BY 4.0.
// The Autopilot challenge is our own; its rules live in autopilot.ts.
import { ONE, ZERO, fromAngles, type Gate, type State } from "../sim/qubit";
import { MINUS, MINUS_I, PLUS, PLUS_I } from "./states";
import { QUANTUM_CURIOUS, QWORLD_SILVER, real, type LessonStep, type QuizTask, type Task, type Text, type Topic } from "./task";

const s = "s" as const;
const h = "h" as const;
const z = { name: "z" } as const;
const rz = { name: "rz", angle: 90 } as const;
const same = (label: string): Text => ({ en: label, uk: label });

const LESSON: readonly LessonStep[] = [
  {
    title: { en: "Off the circle", uk: "Поза колом" },
    body: {
      en: "Here is a new button, S. Press it and watch where the arrow goes: it leaves the circle you know from Gates. Now press “100 shots” before and after S: do the chances change?",
      uk: "Ось нова кнопка: S. Натисни її й простеж, куди рухається стрілка: вона сходить із кола, знайомого з теми «Вентилі». Тепер натисни «100 запусків» до і після S: чи змінюються ймовірності?",
    },
    states: [{ label: "|+⟩", state: PLUS }],
    gates: [s, h],
  },
  {
    title: { en: "A quarter turn", uk: "Чверть оберту" },
    body: {
      en: "One S is a quarter turn around the vertical axis. Find how many presses bring the arrow home. Where is it after two, and which gate do you know that does the same?",
      uk: "Один S — це чверть оберту навколо вертикальної осі. Знайди, за скільки натискань стрілка повернеться на своє місце. Де вона після двох і який знайомий вентиль робить те саме?",
    },
    states: [{ label: "|+⟩", state: PLUS }],
    gates: [s],
  },
  {
    title: { en: "Height and direction", uk: "Висота і напрямок" },
    body: {
      en: "Press S again and again: the arrow goes round, but its height stays. Height sets the chances of 0 and 1. The direction around the vertical axis is called the phase, and a 0/1 measurement does not see it. Only the phase of one amplitude compared with the other counts. A factor in front of the whole state, a global phase, changes nothing you can measure.",
      uk: "Натискай S знову й знову: стрілка ходить по колу, але її висота не змінюється. Висота задає ймовірності 0 і 1. Напрямок навколо вертикальної осі називають фазою, і вимірювання 0/1 його не бачить. Важлива лише фаза однієї амплітуди відносно другої. Множник перед усім станом, тобто глобальна фаза, не змінює нічого, що можна виміряти.",
    },
    states: [{ label: "0.6|0⟩ + 0.8|1⟩", state: real(0.6, 0.8) }],
    gates: [s],
  },
  {
    title: { en: "H alone is not enough", uk: "Самого H замало" },
    body: {
      en: "These two states are called |+i⟩ and |−i⟩, and 100 shots look the same for both. Try H first: still half and half. Now press “Prepare again” and try S, then H. Then press “100 shots”, and do the same for the other state. Now the two answers differ.",
      uk: "Ці два стани називають |+i⟩ та |−i⟩, і 100 запусків для обох виглядають однаково. Спершу спробуй H: і далі пів на пів. Тепер натисни «Приготувати знову» й спробуй S, а потім H. Потім натисни «100 запусків» і зроби те саме з іншим станом. Тепер відповіді різні.",
    },
    states: [{ label: "|+i⟩", state: PLUS_I }, { label: "|−i⟩", state: MINUS_I }],
    gates: [h, s],
  },
  {
    title: { en: "The number i", uk: "Число i" },
    body: {
      en: "S leaves a alone and multiplies b by a new number, i. So |+i⟩ = (|0⟩ + i|1⟩)/√2. All you need here: i times i is −1, which is why two S make one Z. With i around, a chance is the size of an amplitude squared, |a|² and |b|²: for |+i⟩, |i/√2|² = 1/2. Textbooks write a state as cos α|0⟩ + f·sin α|1⟩, where α is half of the tilt θ on the sphere. Here π means 180°, and f is a factor of size 1, such as −1, i or e^(iπ/4). It turns the arrow around the vertical axis and never changes the chances of 0 and 1.",
      uk: "S не чіпає a, а b множить на нове число i. Тому |+i⟩ = (|0⟩ + i|1⟩)/√2. Тут досить знати одне: i помножити на i дорівнює −1, ось чому два S дають один Z. Коли є i, ймовірність — це квадрат модуля амплітуди, |a|² і |b|²: для |+i⟩ це |i/√2|² = 1/2. У підручниках стан записують як cos α|0⟩ + f·sin α|1⟩, де α — половина кута нахилу θ на сфері. Тут π означає 180°, а f — це множник із модулем 1, наприклад −1, i чи e^(iπ/4). Він повертає стрілку навколо вертикальної осі й ніколи не змінює ймовірності 0 і 1.",
    },
    states: [{ label: "|+⟩", state: PLUS }],
    gates: [s],
  },
];

const silver = (id: string, from: string, state: State, outcome: 0 | 1, amplitude: number, ask: Text, solution: Text): QuizTask =>
  ({ id, from, source: QWORLD_SILVER, kind: "percent", state, outcome, amplitude, ask, solution });
const SILVER_PHASE = "C05 Global and Local Phase, task 1";

const onStates = (gate: Gate, label: (ket: string) => Text, states: readonly [string, State][]) =>
  states.map(([ket, start]) => ({ label: label(ket), start, circuit: [gate] }));

const PRACTICE: readonly QuizTask[] = [
  silver("phase-minus", SILVER_PHASE, fromAngles(120, 180), 0, Math.cos(Math.PI / 3),
    {
      en: "A qubit is in the state cos(π/3)|0⟩ + e^(iπ) sin(π/3)|1⟩, where π/3 is 60° and e^(iπ) is −1. What is the chance to measure 0?",
      uk: "Кубіт у стані cos(π/3)|0⟩ + e^(iπ) sin(π/3)|1⟩, де π/3 — це 60°, а e^(iπ) дорівнює −1. Яка ймовірність отримати 0?",
    },
    {
      en: "cos 60° = 1/2, and (1/2)² = 1/4 = 25%. The factor in front of |1⟩ does not touch the chance of 0.",
      uk: "cos 60° = 1/2, а (1/2)² = 1/4 = 25%. Множник перед |1⟩ не впливає на ймовірність 0.",
    }),
  silver("phase-eighth", SILVER_PHASE, fromAngles(90, 45), 1, Math.SQRT1_2,
    {
      en: "A qubit is in the state cos(π/4)|0⟩ + e^(iπ/4) sin(π/4)|1⟩, where π/4 is 45°. The factor e^(iπ/4) is a complex number of size 1: it only sets the phase. What is the chance to measure 1?",
      uk: "Кубіт у стані cos(π/4)|0⟩ + e^(iπ/4) sin(π/4)|1⟩, де π/4 — це 45°. Множник e^(iπ/4) — це комплексне число з модулем 1: воно задає лише фазу. Яка ймовірність отримати 1?",
    },
    {
      en: "The size of e^(iπ/4) is 1, so the chance of 1 is (sin 45°)² = 1/2 = 50%.",
      uk: "Модуль e^(iπ/4) дорівнює 1, тому ймовірність 1 — це (sin 45°)² = 1/2 = 50%.",
    }),
  silver("phase-i", SILVER_PHASE, fromAngles(60, 90), 0, Math.cos(Math.PI / 6),
    {
      en: "A qubit is in the state cos(π/6)|0⟩ + i sin(π/6)|1⟩, where π/6 is 30°. What is the chance to measure 0?",
      uk: "Кубіт у стані cos(π/6)|0⟩ + i sin(π/6)|1⟩, де π/6 — це 30°. Яка ймовірність отримати 0?",
    },
    {
      en: "cos 30° = √3/2, and its square is 3/4 = 75%. The i sits in front of |1⟩ and changes only the phase.",
      uk: "cos 30° = √3/2, а його квадрат дорівнює 3/4 = 75%. Число i стоїть перед |1⟩ і змінює лише фазу.",
    }),
  {
    id: "z-plus", from: "6.8 Check Your Understanding, question 9", source: QUANTUM_CURIOUS, kind: "choice", correct: 2,
    options: [same("|+⟩"), same("|1⟩"), same("|−⟩"), same("|+i⟩")],
    demos: onStates(z, (ket) => same(`Z → ${ket}`), [["|+⟩", PLUS]]),
    ask: {
      en: "You apply Z to |+⟩ = (|0⟩ + |1⟩)/√2. Which state do you get?",
      uk: "До |+⟩ = (|0⟩ + |1⟩)/√2 застосовують Z. Який стан вийде?",
    },
    solution: {
      en: "Z changes the sign of b: (|0⟩ − |1⟩)/√2, which is |−⟩. On the sphere it is a half turn around the vertical axis.",
      uk: "Z змінює знак b: виходить (|0⟩ − |1⟩)/√2, тобто |−⟩. На сфері це пів оберту навколо вертикальної осі.",
    },
  },
  {
    id: "z-histograms", from: "6.8 Check Your Understanding, question 11", source: QUANTUM_CURIOUS, kind: "choice", correct: 1,
    options: [
      { en: "Only for |1⟩", uk: "Лише для |1⟩" },
      { en: "None of the four", uk: "Жодна з чотирьох" },
      { en: "Only for |+⟩ and |−⟩", uk: "Лише для |+⟩ та |−⟩" },
      { en: "All four", uk: "Усі чотири" },
    ],
    demos: onStates(z, (ket) => same(`Z → ${ket}`), [["|0⟩", ZERO], ["|1⟩", ONE], ["|+⟩", PLUS], ["|−⟩", MINUS]]),
    ask: {
      en: "Take |0⟩, |1⟩, |+⟩ and |−⟩. Apply Z to each and measure many copies. Compared with measuring without Z, for which states do the counts change (beyond random noise)?",
      uk: "Візьми |0⟩, |1⟩, |+⟩ та |−⟩. До кожного застосуй Z і виміряй багато копій. Для яких станів зміняться підрахунки порівняно з вимірюванням без Z (якщо не зважати на випадковий розкид)?",
    },
    solution: {
      en: "None. Z leaves |0⟩ as it is. It turns |1⟩ into −|1⟩: a sign in front of the whole state is a global phase, so this is the same state. It swaps |+⟩ and |−⟩, which are different states, but both give 0 and 1 half of the time.",
      uk: "Жодна. Z не змінює |0⟩. |1⟩ він перетворює на −|1⟩: знак перед усім станом — це глобальна фаза, тож це той самий стан. |+⟩ та |−⟩ він міняє місцями: це різні стани, але обидва дають 0 і 1 у половині випадків.",
    },
  },
  {
    id: "rz-still", from: "C08 Operations on Bloch Sphere, task 2", source: QWORLD_SILVER, kind: "choice", correct: 3,
    options: [
      { en: "|+⟩ and |−⟩", uk: "|+⟩ та |−⟩" },
      { en: "|+i⟩ and |−i⟩", uk: "|+i⟩ та |−i⟩" },
      { en: "No state at all", uk: "Жоден стан" },
      { en: "|0⟩ and |1⟩", uk: "|0⟩ та |1⟩" },
    ],
    demos: onStates(rz, (ket) => ({ en: `RZ 90° on ${ket}`, uk: `RZ на 90° для ${ket}` }),
      [["|0⟩", ZERO], ["|1⟩", ONE], ["|+⟩", PLUS], ["|+i⟩", PLUS_I]]),
    ask: {
      en: "The gate RZ turns the arrow around the vertical axis by any angle you choose. Which states does it leave unchanged, whatever the angle? A global phase does not make a state different.",
      uk: "Вентиль RZ повертає стрілку навколо вертикальної осі на будь-який обраний кут. Які стани він лишає без змін за будь-якого кута? Глобальна фаза не робить стан іншим.",
    },
    solution: {
      en: "|0⟩ and |1⟩. Their arrows point along the axis of the turn, so turning does not move them. The amplitude does get a factor in front, but a factor on the whole state changes no result of any measurement. Every other arrow goes round.",
      uk: "|0⟩ та |1⟩. Їхні стрілки лежать на осі повороту, тому поворот їх не зрушує. Амплітуда справді отримує множник, але множник перед усім станом не змінює результатів жодного вимірювання. Усі інші стрілки рухаються по колу.",
    },
  },
];

const CHALLENGE: Task = {
  id: "autopilot", from: "", kind: "autopilot",
  ask: {
    en: "Fly the qubit to the goal: build a program of up to 4 gates (H, S), then launch. There are four flights. Before launching, predict where your program would take the other start named below: a flight counts only if it lands and your prediction was right.",
    uk: "Доведи кубіт до цілі: склади програму щонайбільше з 4 вентилів (H, S) і запусти. Усього чотири польоти. Перед запуском передбач, куди твоя програма привела б інший старт, названий нижче: політ зараховується, лише якщо кубіт влучив у ціль і передбачення правильне.",
  },
  solution: {
    en: "S is a quarter turn around the vertical axis, so it keeps the height. H swaps |+⟩ with |0⟩, |−⟩ with |1⟩, and |+i⟩ with |−i⟩. One 0/1 measurement tells two states apart for certain only if they end at opposite ends of the vertical axis.",
    uk: "S — це чверть оберту навколо вертикальної осі, тому висоту він зберігає. H міняє місцями |+⟩ та |0⟩, |−⟩ та |1⟩, а також |+i⟩ та |−i⟩. Одне вимірювання 0/1 напевно розрізняє два стани, лише якщо вони опиняються на протилежних кінцях вертикальної осі.",
  },
};

export const PHASE: Topic = {
  id: "phase", title: "topicPhase", about: "aboutPhase", story: "storyPhase", source: QWORLD_SILVER,
  lesson: LESSON, practice: PRACTICE, challenge: CHALLENGE,
};
