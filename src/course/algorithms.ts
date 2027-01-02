// Topic "First algorithms": lesson and tasks, all our own.
import { h, MIRROR } from "./boxes";
import { realPair, type LessonStep, type PracticeTask, type Task, type Text, type Topic } from "./task";

const same = (label: string): Text => ({ en: label, uk: label });

const UNIFORM = [h(0), h(1)];

const LESSON: readonly LessonStep[] = [
  { title: { en: "A sealed box", uk: "Закрита скринька" },
    body: { en: "The box turns an input x into f(x). Do f(0) and f(1) match? Press “box”. Then press “Prepare again”, press “qc.x(0)”, then “box”. With qubit 1 starting at 0, it shows f(x). How many times did you have to ask?",
            uk: "Скринька перетворює вхід x на f(x). Чи однакові f(0) та f(1)? Натисни «скринька». Потім «Приготувати знову», «qc.x(0)» і знову «скринька». Якщо кубіт 1 спочатку 0, він покаже f(x). Скільки разів довелося питати?" },
    states: [], pair: { prepare: [], lines: ["qc.x(0)", "box"], box: "deutsch" } },
  { title: { en: "Ask once", uk: "Запитай один раз" },
    body: { en: "Ask with a split input: press the lines in order. Then press “another box” and repeat. This is Deutsch's algorithm.",
            uk: "Запитай розщепленим входом: натискай рядки по черзі. Потім натисни «інша скринька» і повтори. Це алгоритм Дойча." },
    states: [], pair: { prepare: [], lines: ["qc.x(1)", "qc.h(0)", "qc.h(1)", "box", "qc.h(0)"], box: "deutsch" } },
  { title: { en: "A hidden mark", uk: "Прихована позначка" },
    body: { en: "Four cards, one is special. The box flips the sign of its bar. Press “box”, then run 100 shots. The bars show what only a simulator can see. Can the 100 shots find the card?",
            uk: "Чотири картки, одна особлива. Скринька перевертає знак її стовпчика. Натисни «скринька», потім «100 запусків». Стовпчики показують те, що бачить лише симулятор. Чи знайдуть картку 100 запусків?" },
    states: [], pair: { prepare: UNIFORM, lines: ["box"], box: "card" } },
  { title: { en: "Mirror at the average", uk: "Дзеркало на середньому" },
    body: { en: "“Mirror” flips every bar over the average height, then flips the sign of all of them. Press it after the box. This is Grover's search.",
            uk: "«Дзеркало» відбиває кожен стовпчик відносно середньої висоти, а потім змінює знак усіх. Натисни його після скриньки. Це пошук Гровера." },
    states: [], pair: { prepare: UNIFORM, lines: ["box", "mirror"], box: "card" } },
];

const PRACTICE: readonly PracticeTask[] = [
  { id: "algo-not", from: "", kind: "choice", demos: [], correct: 1,
    options: [{ en: "Always 0", uk: "Завжди 0" }, { en: "Always 1", uk: "Завжди 1" },
              { en: "0 or 1, half each", uk: "0 або 1, порівну" }, { en: "The same as qubit 1", uk: "Те саме, що кубіт 1" }],
    ask: { en: "In Deutsch's circuit the box is cx(0, 1), x(1). What does qubit 0 give?",
           uk: "У схемі Дойча скринька — це cx(0, 1), x(1). Що дасть кубіт 0?" },
    solution: { en: "f(0) and f(1) differ, so 1. The extra x only changes the sign of the whole state.",
                uk: "f(0) та f(1) різні, тож 1. Зайвий x міняє лише знак усього стану." } },
  { id: "algo-learned", from: "", kind: "choice", demos: [], correct: 3,
    options: [{ en: "f(0) is 0", uk: "f(0) дорівнює 0" }, { en: "Both f(0) and f(1)", uk: "І f(0), і f(1)" },
              { en: "f(0) and f(1) differ", uk: "f(0) та f(1) різні" }, { en: "f(0) and f(1) match", uk: "f(0) та f(1) однакові" }],
    ask: { en: "Deutsch's circuit gave 0. What did you learn?", uk: "Схема Дойча дала 0. Що ти дізнався?" },
    solution: { en: "Only that they match, not their values.", uk: "Лише що вони однакові, але не їхні значення." } },
  { id: "algo-forgot", from: "", kind: "choice", demos: [], correct: 0,
    options: [{ en: "Always 0", uk: "Завжди 0" }, { en: "Always 1", uk: "Завжди 1" },
              { en: "Half and half", uk: "Порівну" }],
    ask: { en: "You forgot x(1). The box is cx(0, 1). What does qubit 0 give?", uk: "Ти забув x(1). У скриньці cx(0, 1). Що дасть кубіт 0?" },
    solution: { en: "Without x(1), qubit 1 is |+⟩. cx cannot change it, so no sign appears. Qubit 0 gives 0.",
                uk: "Без x(1) кубіт 1 у стані |+⟩. cx не може його змінити, тож знак не зʼявляється. Кубіт 0 дає 0." } },
  { id: "algo-too-early", from: "", kind: "choice", demos: [], correct: 1,
    options: [same("0%"), same("25%"), same("50%"), same("100%")],
    ask: { en: "Grover: you measure right after the box, without the mirror. What is the chance to see the special card?",
           uk: "Гровер: ти вимірюєш одразу після скриньки, без дзеркала. Яка ймовірність побачити особливу картку?" },
    solution: { en: "A sign does not change a chance: still 1 in 4.", uk: "Знак не змінює ймовірність: і далі 1 з 4." } },
];

const CHALLENGE: Task = { id: "algo-oracle", from: "", kind: "write-pair", allowed: ["x", "h", "cx"], maxLines: 5,
  frame: { before: UNIFORM, after: MIRROR },
  // The tests check the box itself, without the frame.
  tests: [
    { start: realPair(0.5, 0.5, 0.5, 0.5), goal: realPair(0.5, 0.5, -0.5, 0.5) },
    { start: realPair(0.1, 0.3, 0.5, Math.sqrt(0.65)), goal: realPair(0.1, 0.3, -0.5, Math.sqrt(0.65)) },
  ],
  answer: "qc.x(0)\nqc.h(1)\nqc.cx(0, 1)\nqc.h(1)\nqc.x(0)",
  predict: {
    kind: "chances",
    ask: { en: "Your box runs twice in a row, then the mirror. What are the chances?", uk: "Твоя скринька спрацює двічі поспіль, потім дзеркало. Які ймовірності?" },
    options: [
      { label: { en: "10: 100%", uk: "10: 100%" }, chances: [0, 0, 1, 0] },
      { label: { en: "25% each", uk: "по 25%" }, chances: [0.25, 0.25, 0.25, 0.25] },
      { label: { en: "10: 0%, others 33%", uk: "10: 0%, решта по 33%" }, chances: [1 / 3, 1 / 3, 0, 1 / 3] },
    ],
  },
  ask: { en: "Write the box that marks card 10. h(1), cx(0, 1), h(1) flips the sign of 11 only.",
         uk: "Напиши скриньку, що позначає картку 10. h(1), cx(0, 1), h(1) міняє знак лише в 11." },
  solution: { en: "x(0), h(1), cx(0, 1), h(1), x(0). Move 10 to 11, mark it, move it back.", uk: "x(0), h(1), cx(0, 1), h(1), x(0). Перенеси 10 в 11, познач і поверни." } };

export const ALGORITHMS: Topic = {
  id: "algorithms", title: "topicAlgorithms", about: "aboutAlgorithms", story: "storyAlgorithms",
  note: {
    en: "These are toy examples. Someone has already built the box with the answer inside, and on two qubits there is no practical gain.",
    uk: "Це іграшкові приклади. Скриньку з відповіддю хтось уже побудував, і на двох кубітах практичної вигоди немає.",
  },
  lesson: LESSON, practice: PRACTICE, challenge: CHALLENGE,
};
