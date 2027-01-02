// Topic "Entanglement": lesson and tasks, all our own.
import { cx, h, x } from "./boxes";
import { realPair, type LessonStep, type PracticeTask, type Task, type Text, type Topic } from "./task";

const same = (label: string): Text => ({ en: label, uk: label });

const R = Math.SQRT1_2;
const BELL = [h(0), cx(0, 1)];

const LESSON: readonly LessonStep[] = [
  { title: { en: "Two lines", uk: "Два рядки" },
    body: { en: "Press h(0), then cx(0, 1). Which bars are left? Run 100 shots.",
            uk: "Натисни h(0), потім cx(0, 1). Які стовпчики лишилися? Зроби 100 запусків." },
    states: [], pair: { prepare: [], lines: ["qc.h(0)", "qc.cx(0, 1)"] } },
  { title: { en: "Measure one", uk: "Виміряй один" },
    body: { en: "Measure only qubit 0. Watch all the bars. What will qubit 1 say now? Check it.",
            uk: "Виміряй лише кубіт 0. Стеж за всіма стовпчиками. Що тепер скаже кубіт 1? Перевір." },
    states: [], pair: { prepare: BELL, lines: [] }, once: true },
  { title: { en: "Not two separate qubits", uk: "Не два окремі кубіти" },
    body: { en: "Try to get only 00 and 11 with h and x. It cannot be done: this Bell state cannot be split into a separate state for each qubit. This is called entanglement.",
            uk: "Спробуй отримати лише 00 та 11 через h і x. Не вийде: цей стан Белла не можна розкласти на окремі стани кубітів. Це називають заплутаністю." },
    states: [], pair: { prepare: [], lines: ["qc.x(0)", "qc.x(1)", "qc.h(0)", "qc.h(1)"] } },
  { title: { en: "Ask another question", uk: "Постав інше запитання" },
    body: { en: "Apply h to both qubits of the Bell pair. Do the two answers still agree? A box that hands out pairs of qubits in state 00 or 11 would not: after h on both it gives all four.",
            uk: "Застосуй h до обох кубітів пари Белла. Відповіді й далі збігаються? Скринька, що видає пари кубітів у стані 00 або 11, так не вміє: після h на обох вона дає всі чотири." },
    states: [], pair: { prepare: BELL, lines: ["qc.h(0)", "qc.h(1)"] } },
];

const PRACTICE: readonly PracticeTask[] = [
  { id: "ent-opposite", from: "", kind: "choice", demos: [], correct: 2,
    options: [{ en: "00 and 11", uk: "00 та 11" }, { en: "10 and 11", uk: "10 та 11" },
              { en: "01 and 10", uk: "01 та 10" }, { en: "All four", uk: "Усі чотири" }],
    ask: { en: "Start in 00: h(0), x(1), cx(0, 1). Which results can appear?", uk: "Старт 00: h(0), x(1), cx(0, 1). Які результати можливі?" },
    solution: { en: "10 and 11 appear first; cx turns 11 into 01. The two qubits always disagree.",
                uk: "Спершу є 10 та 11; cx перетворює 11 на 01. Кубіти завжди відповідають по-різному." } },
  { id: "ent-then-h", from: "", kind: "choice", demos: [], correct: 1,
    options: [{ en: "The same as Alice's: always 1", uk: "Те саме, що в Аліси: завжди 1" }, { en: "0 or 1, half each", uk: "0 або 1, порівну" },
              { en: "Always 0", uk: "Завжди 0" }],
    ask: { en: "A Bell pair 00 + 11. Alice measures hers and gets 1. Then Bob applies h to his and measures. What does he get?",
           uk: "Пара Белла 00 + 11. Аліса вимірює свій і отримує 1. Потім Боб застосовує h до свого й вимірює. Що він отримає?" },
    solution: { en: "After Alice, Bob's qubit is |1⟩. h turns it into |−⟩: half and half.", uk: "Після Аліси кубіт Боба в |1⟩. h робить із нього |−⟩: порівну." } },
  { id: "ent-no-message", from: "", kind: "choice", demos: [], correct: 2,
    options: [
      { en: "All his results become equal once Alice measures", uk: "Усі його результати стають однаковими, щойно Аліса виміряла" },
      { en: "Half and half only until Alice measures", uk: "Порівну лише доти, доки Аліса не виміряла" },
      { en: "Half and half, whether Alice measured or not", uk: "Порівну, вимірювала Аліса чи ні" },
      { en: "Alice's message, copied into his results", uk: "Повідомлення Аліси, переписане в його результати" }],
    ask: { en: "Bob measures many Bell pairs and hears nothing from Alice. What does he see?",
           uk: "Боб вимірює багато пар Белла й нічого не чує від Аліси. Що він бачить?" },
    solution: { en: "A fair coin either way. Alice cannot change Bob's chances, so she cannot send a message. The match shows when they compare notes.",
                uk: "У будь-якому разі чесну монетку. Аліса не може змінити ймовірності Боба, тож не може передати повідомлення. Збіг видно, коли вони порівняють записи." } },
  { id: "ent-which", from: "", kind: "choice", demos: [], correct: 3,
    options: [
      same("(|00⟩ + |11⟩)/√2"), same("(|01⟩ − |10⟩)/√2"),
      same("½(|00⟩ + |01⟩ + |10⟩ − |11⟩)"), same("½(|00⟩ − |01⟩ + |10⟩ − |11⟩)")],
    why: [
      { en: "Here one answer fixes the other.", uk: "Тут одна відповідь визначає другу." },
      { en: "The answers are always opposite: still linked.", uk: "Відповіді завжди протилежні: звʼязок є." },
      { en: "The heights match, but one minus ties the qubits together.", uk: "Висоти однакові, але один мінус звʼязує кубіти." },
      null],
    ask: { en: "Which state is just two separate qubits?", uk: "Який стан це просто два окремі кубіти?" },
    solution: { en: "The last one: qubit 0 is |−⟩ and qubit 1 is |+⟩, each on its own.", uk: "Останній: кубіт 0 у стані |−⟩, а кубіт 1 у стані |+⟩, кожен окремо." } },
];

const CHALLENGE: Task = { id: "ent-singlet", from: "", kind: "write-pair", allowed: ["h", "x", "z", "cx"], maxLines: 6,
  tests: [{ start: realPair(1, 0, 0, 0), goal: realPair(0, R, -R, 0) }],
  answer: "qc.h(0)\nqc.z(0)\nqc.x(1)\nqc.cx(0, 1)",
  predict: {
    kind: "results", before: [x(0)],
    ask: { en: "Add x(0) before your first line. Which results can appear?", uk: "Додай x(0) перед першим рядком. Які результати можливі?" },
  },
  ask: { en: "Make (|01⟩ − |10⟩)/√2 from 00.", uk: "Зроби (|01⟩ − |10⟩)/√2 з 00." },
  solution: { en: "One way: h(0), z(0), x(1), cx(0, 1). A minus in front of both bars is the same state.",
              uk: "Один зі шляхів: h(0), z(0), x(1), cx(0, 1). Мінус перед обома стовпчиками дає той самий стан." } };

export const ENTANGLE: Topic = {
  id: "entangle", title: "topicEntangle", about: "aboutEntangle", story: "storyEntangle",
  lesson: LESSON, practice: PRACTICE, challenge: CHALLENGE,
};
