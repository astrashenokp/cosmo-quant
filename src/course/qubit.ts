// Topic "The qubit". Lesson and tasks are our own.
import { ONE, ZERO } from "../sim/qubit";
import { real, type LessonStep, type QuizTask, type Task, type Text, type Topic } from "./task";

const h = { name: "h" } as const;
const same = (label: string): Text => ({ en: label, uk: label });

const LESSON: readonly LessonStep[] = [
  {
    title: { en: "More than two settings", uk: "Більше ніж два положення" },
    body: {
      en: "An ordinary bit is 0 or 1. Here is a third choice. Press “100 shots” on each. What is different about the third?",
      uk: "Звичайний біт це 0 або 1. Тут є третій варіант. Натисни «100 запусків» для кожного. Чим відрізняється третій?",
    },
    states: [{ label: "|0⟩", state: ZERO }, { label: "|1⟩", state: ONE }, { label: "0.6|0⟩ + 0.8|1⟩", state: real(0.6, 0.8) }],
  },
  {
    title: { en: "One answer", uk: "Одна відповідь" },
    body: {
      en: "Measure once. Measure again without preparing. Can you get 0.6 and 0.8 back from what you saw?",
      uk: "Виміряй раз. Виміряй ще, не готуючи заново. Чи можна з побаченого дізнатися числа 0.6 і 0.8?",
    },
    states: [{ label: "0.6|0⟩ + 0.8|1⟩", state: real(0.6, 0.8) }],
    once: true,
  },
  {
    title: { en: "The rule of squares", uk: "Правило квадратів" },
    body: {
      en: "Move the slider. The two chances are a² and b². What do they always add up to? Here a and b are ordinary real numbers; together they are the state.",
      uk: "Рухай повзунок. Дві ймовірності це a² і b². Скільки вони завжди дають у сумі? Тут a і b звичайні дійсні числа; разом вони і є станом.",
    },
    states: [],
    turn: true,
  },
  {
    title: { en: "Many copies", uk: "Багато копій" },
    body: {
      en: "Run 100 shots on each state. The counts tell you about a² and b². What do they hide?",
      uk: "Зроби 100 запусків для кожного стану. Підрахунки розповідають про a² і b². Що вони приховують?",
    },
    states: [{ label: "0.6|0⟩ + 0.8|1⟩", state: real(0.6, 0.8) }, { label: "0.6|0⟩ − 0.8|1⟩", state: real(0.6, -0.8) }],
  },
];

const PRACTICE: readonly QuizTask[] = [
  {
    id: "qubit-missing", from: "", kind: "percent", state: real(0.8, -0.6), outcome: 1, amplitude: -0.6,
    ask: {
      en: "A qubit is 0.8|0⟩ + b|1⟩. Without working out b, what is the chance to measure 1?",
      uk: "Стан кубіта 0.8|0⟩ + b|1⟩. Не обчислюючи b, скажи: яка ймовірність отримати 1?",
    },
    solution: {
      en: "The chances add up to 1. The chance of 0 is 0.64, so the chance of 1 is 36%.",
      uk: "Ймовірності в сумі дають 1. Для 0 це 0.64, тож для 1 це 36%.",
    },
  },
  {
    id: "qubit-valid", from: "", kind: "choice", demos: [], correct: 2,
    options: [same("0.5|0⟩ + 0.5|1⟩"), same("0.7|0⟩ + 0.3|1⟩"), same("0.6|0⟩ − 0.8|1⟩"), same("1|0⟩ + 1|1⟩")],
    why: [
      { en: "Square both and add: 0.5, not 1.", uk: "Піднеси обидва до квадрата й додай: 0.5, а не 1." },
      { en: "0.7 + 0.3 is 1, but the rule is about squares.", uk: "0.7 + 0.3 дорівнює 1, але правило про квадрати." },
      null,
      { en: "The squares add up to 2.", uk: "Сума квадратів дорівнює 2." },
    ],
    ask: { en: "Which of these can be the state of a qubit?", uk: "Що з цього може бути станом кубіта?" },
    solution: { en: "0.36 + 0.64 = 1. A minus sign is allowed.", uk: "0.36 + 0.64 = 1. Мінус дозволений." },
  },
  {
    id: "qubit-one-shot", from: "", kind: "choice", demos: [], correct: 3,
    options: [
      { en: "The state was |1⟩", uk: "Стан був |1⟩" },
      { en: "1 was more likely than 0", uk: "1 була ймовірніша за 0" },
      { en: "a was 0", uk: "a дорівнювало 0" },
      { en: "b was not 0", uk: "b не дорівнювало 0" },
    ],
    why: [
      { en: "Many states can answer 1.", uk: "Результат 1 можуть дати багато станів." },
      { en: "Unlikely results happen too.", uk: "Малоймовірні результати теж трапляються." },
      { en: "With a not 0 you can still get 1.", uk: "1 може випасти й тоді, коли a не нуль." },
      null,
    ],
    ask: {
      en: "A friend prepares one qubit and does not say how. You measure it once and get 1. What do you know for certain?",
      uk: "Друг готує один кубіт і не каже як. Ти вимірюєш його один раз і отримуєш 1. Що ти знаєш напевно?",
    },
    solution: { en: "Only that 1 was possible, so b was not 0.", uk: "Лише те, що 1 була можлива, тобто b не нуль." },
  },
  {
    id: "qubit-twice", from: "", kind: "count", start: real(0.6, 0.8), circuit: ["measure", "measure"], outcome: 0, shots: 1000,
    ask: {
      en: "Prepare 0.6|0⟩ + 0.8|1⟩, measure, then measure again. In 1000 runs, about how many end with 0?",
      uk: "Приготуй 0.6|0⟩ + 0.8|1⟩, виміряй і виміряй ще раз. Скільки запусків із 1000 у середньому закінчаться на 0?",
    },
    solution: {
      en: "The first measurement gives 0 in about 360 runs. The second repeats the first, so 360.",
      uk: "Перше вимірювання дає 0 приблизно у 360 запусках. Друге повторює перше, тож 360.",
    },
  },
];

const CHALLENGE: Task = {
  id: "qubit-hidden", from: "", kind: "choice", correct: 1,
  options: [
    same("0.6|0⟩ + 0.8|1⟩  /  0.6|0⟩ − 0.8|1⟩"),
    same("0.6|0⟩ + 0.8|1⟩  /  −0.6|0⟩ − 0.8|1⟩"),
    same("0.6|0⟩ + 0.8|1⟩  /  0.8|0⟩ + 0.6|1⟩"),
    { en: "Every pair can be told apart", uk: "Кожну пару можна розрізнити" },
  ],
  demos: [
    { label: same("H: 0.6, 0.8"), start: real(0.6, 0.8), circuit: [h] },
    { label: same("H: 0.6, −0.8"), start: real(0.6, -0.8), circuit: [h] },
    { label: same("H: −0.6, −0.8"), start: real(-0.6, -0.8), circuit: [h] },
  ],
  ask: {
    en: "You get as many copies as you like. Which pair can no measurement ever tell apart?",
    uk: "Копій можна взяти скільки завгодно. Яку пару не розрізнить жодне вимірювання?",
  },
  solution: {
    en: "Flipping both signs changes no chance in any measurement: it is the same state. One flipped sign shows up after H.",
    uk: "Зміна обох знаків не змінює ймовірностей у жодному вимірюванні: це той самий стан. Один змінений знак видно після H.",
  },
};

export const QUBIT: Topic = {
  id: "qubit", title: "topicQubit", about: "aboutQubit", story: "storyQubit",
  lesson: LESSON, practice: PRACTICE, challenge: CHALLENGE,
};
