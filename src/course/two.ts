// Topic "Two qubits": lesson and tasks, all our own.
import type { Op } from "../sim/pair";
import type { LessonStep, PracticeTask, Task, Text, Topic } from "./task";

const same = (label: string): Text => ({ en: label, uk: label });

// Makes 0.6|00⟩ + 0.8|01⟩ from 00.
const ry: Op = { name: "ry", angle: (360 * Math.atan2(0.8, 0.6)) / Math.PI, q: 0 };

const LESSON: readonly LessonStep[] = [
  { title: { en: "Four places", uk: "Чотири місця" },
    body: { en: "Two qubits give four results. Flip each qubit and watch the bar move. The right digit is qubit 0.",
            uk: "Два кубіти дають чотири результати. Перевертай кожен і стеж за стовпчиком. Права цифра це кубіт 0." },
    states: [], pair: { prepare: [], lines: ["qc.x(0)", "qc.x(1)"] } },
  { title: { en: "Splitting", uk: "Розщеплення" },
    body: { en: "Apply h to one qubit, then the other. Then prepare again and press x(0) first. Which bars point down?",
            uk: "Застосуй h до одного кубіта, потім до другого. Тоді приготуй знову й спершу натисни x(0). Які стовпчики дивляться вниз?" },
    states: [], pair: { prepare: [], lines: ["qc.x(0)", "qc.h(0)", "qc.h(1)"] } },
  { title: { en: "One looks at the other", uk: "Один дивиться на другого" },
    body: { en: "Press cx(0, 1) on 00. Then prepare again, press x(0), then cx(0, 1) again. This gate is called CNOT: qubit 0 controls, qubit 1 is the target.",
            uk: "Натисни cx(0, 1) на 00. Потім приготуй знову, натисни x(0), тоді ще раз cx(0, 1). Це вентиль CNOT: кубіт 0 керує, кубіт 1 є ціллю." },
    states: [], pair: { prepare: [], lines: ["qc.x(0)", "qc.cx(0, 1)"] } },
  { title: { en: "Bars trade places", uk: "Стовпчики міняються" },
    body: { en: "Here two bars have different heights. Which two will cx swap? Press it twice.",
            uk: "Тут два стовпчики різної висоти. Які два поміняє cx? Натисни двічі." },
    states: [], pair: { prepare: [ry], lines: ["qc.cx(0, 1)"] } },
];

const PRACTICE: readonly PracticeTask[] = [
  { id: "two-idle", from: "", kind: "choice", demos: [], correct: 2,
    options: [same("01"), same("11"), same("10"), same("00")],
    ask: { en: "Start in 00: qc.x(1), qc.cx(0, 1). What do you measure?", uk: "Старт 00: qc.x(1), qc.cx(0, 1). Що покаже вимірювання?" },
    solution: { en: "The control is qubit 0 and it is 0, so nothing happens: 10.", uk: "Керує кубіт 0, а він 0, тому нічого не стається: 10." } },
  { id: "two-back", from: "", kind: "choice", demos: [], correct: 0,
    options: [same("10"), same("11"), same("01"), same("00")],
    ask: { en: "Start in 00: qc.x(0), qc.cx(0, 1), qc.cx(1, 0). What do you measure?",
           uk: "Старт 00: qc.x(0), qc.cx(0, 1), qc.cx(1, 0). Що покаже вимірювання?" },
    solution: { en: "01 becomes 11. Then qubit 1 controls and flips qubit 0: 10.", uk: "01 стає 11. Потім керує кубіт 1 і перевертає кубіт 0: 10." } },
  { id: "two-control-zero", from: "", kind: "choice", demos: [], correct: 3,
    options: [
      { en: "00 and 11", uk: "00 та 11" }, { en: "00 and 01", uk: "00 та 01" },
      { en: "All four", uk: "Усі чотири" }, { en: "00 and 10", uk: "00 та 10" }],
    ask: { en: "Start in 00: qc.h(1), qc.cx(0, 1). Which results can appear?", uk: "Старт 00: qc.h(1), qc.cx(0, 1). Які результати можливі?" },
    solution: { en: "h split qubit 1, but the control, qubit 0, is still 0.", uk: "h розщепив кубіт 1, але керівний кубіт 0 досі 0." } },
  { id: "two-flat", from: "", kind: "choice", demos: [], correct: 1,
    options: [
      { en: "Only 00 and 11, half each", uk: "Лише 00 та 11, порівну" },
      { en: "All four, 25% each", uk: "Усі чотири, по 25%" },
      { en: "00 50%, 01 25%, 11 25%", uk: "00 50%, 01 25%, 11 25%" },
      { en: "Only 00 and 10, half each", uk: "Лише 00 та 10, порівну" }],
    ask: { en: "Start in 00: qc.h(0), qc.h(1), qc.cx(0, 1). What are the chances?", uk: "Старт 00: qc.h(0), qc.h(1), qc.cx(0, 1). Які ймовірності?" },
    solution: { en: "cx swaps two bars of equal height, so nothing changes.", uk: "cx міняє два однакові стовпчики, тож нічого не змінюється." } },
];

const CHALLENGE: Task = { id: "two-kickback", from: "", kind: "choice", demos: [], correct: 2,
  options: [
    { en: "0 or 1, half each", uk: "0 або 1, порівну" }, { en: "Always 0", uk: "Завжди 0" },
    { en: "Always 1", uk: "Завжди 1" }, { en: "Always the same as qubit 1", uk: "Завжди те саме, що кубіт 1" }],
  why: [
    { en: "Follow the signs of the four bars, not only their heights.", uk: "Стеж за знаками чотирьох стовпчиків, а не лише за висотою." },
    { en: "That is what happens without cx. cx changed the control.", uk: "Так було б без cx. Вентиль cx змінив керівний кубіт." },
    null,
    { en: "Check the bars: qubit 1 is 0 or 1, qubit 0 is not.", uk: "Глянь на стовпчики: кубіт 1 буває 0 і 1, а кубіт 0 ні." }],
  ask: { en: "Start in 00: x(1), h(0), h(1), cx(0, 1), h(0). What does qubit 0 give?",
         uk: "Старт 00: x(1), h(0), h(1), cx(0, 1), h(0). Що дасть кубіт 0?" },
  solution: { en: "Here cx changed the sign inside the control, not the target: |+⟩ became |−⟩, and h turns |−⟩ into 1.",
              uk: "Тут cx змінив знак у керівному кубіті, а не в цільовому: |+⟩ став |−⟩, а h переводить |−⟩ в 1." } };

export const TWO: Topic = {
  id: "two", title: "topicTwo", about: "aboutTwo", story: "storyTwo",
  lesson: LESSON, practice: PRACTICE, challenge: CHALLENGE,
};
