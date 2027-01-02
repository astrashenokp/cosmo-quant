// Topic "Measurement".
// Tasks are adapted from QWorld Bronze-Qiskit (Abuzer Yakaryilmaz), CC BY 4.0.
import { ONE, ZERO } from "../sim/qubit";
import type { Instruction } from "./circuit";
import { QWORLD, real, type LessonStep, type QuizTask, type Task, type Topic } from "./task";

const LESSON: readonly LessonStep[] = [
  {
    title: { en: "Two possible answers", uk: "Дві можливі відповіді" },
    body: {
      en: "|0⟩ and |1⟩ are names of two qubit states, read “ket zero” and “ket one”. When you measure a qubit you get 0 or 1, nothing else. A qubit prepared in |0⟩ always answers 0, one in |1⟩ always answers 1. Try both. In this topic we always ask the same question, 0 or 1; other kinds of measurement exist.",
      uk: "|0⟩ та |1⟩ — це назви двох станів кубіта, читають «кет нуль» і «кет один». Коли вимірюєш кубіт, отримуєш 0 або 1 і нічого іншого. Кубіт, приготований у |0⟩, завжди відповідає 0, а в |1⟩ — завжди 1. Спробуй обидва. У цій темі ми завжди ставимо те саме запитання, 0 чи 1; бувають і інші вимірювання.",
    },
    states: [{ label: "|0⟩", state: ZERO }, { label: "|1⟩", state: ONE }],
  },
  {
    title: { en: "Equal chances", uk: "Порівну" },
    body: {
      en: "|+⟩ is a state with equal chances of 0 and 1. One measurement still gives just 0 or 1, and you cannot know which in advance. Measure it, prepare it again, measure again. Then try 100 shots. Here + is just the name of the state; the numbers a and b are explained in the next step.",
      uk: "|+⟩ — це стан, у якому 0 і 1 мають однакові ймовірності. Одне вимірювання все одно дає лише 0 або 1, і наперед не відомо, що саме випаде. Виміряй, приготуй знову, виміряй ще раз. Потім спробуй 100 запусків. Знак + тут лише назва стану, а що таке числа a та b, пояснено в наступному кроці.",
    },
    states: [{ label: "|+⟩", state: real(Math.SQRT1_2, Math.SQRT1_2) }],
  },
  {
    title: { en: "Amplitudes", uk: "Амплітуди" },
    body: {
      en: "A state is written a|0⟩ + b|1⟩. The numbers a and b are amplitudes. The chance of 0 is a², the chance of 1 is b², so a² + b² = 1. Turn the arrow and watch a, b and the two chances. In this topic a and b are ordinary real numbers, so the arrow stays on one circle.",
      uk: "Стан записують як a|0⟩ + b|1⟩. Числа a та b називають амплітудами. Ймовірність 0 дорівнює a², ймовірність 1 дорівнює b², тому a² + b² = 1. Повертай стрілку й стеж за a, b та обома ймовірностями. У цій темі a та b звичайні дійсні числа, тому стрілка лишається на одному колі.",
    },
    states: [],
    turn: true,
  },
  {
    title: { en: "A sign can hide", uk: "Знак може ховатися" },
    body: {
      en: "Amplitudes can be negative. Squaring removes the sign, so these two states give the same odds here. They are still different arrows, and another gate can tell them apart. Flipping both signs at once is different: it gives the same state, with the same arrow.",
      uk: "Амплітуди можуть бути відʼємними. Піднесення до квадрата прибирає знак, тому ці два стани тут дають однакові ймовірності. Але це різні стрілки, і інший вентиль може їх розрізнити. А якщо змінити обидва знаки одразу, це той самий стан і та сама стрілка.",
    },
    states: [{ label: "0.6|0⟩ + 0.8|1⟩", state: real(0.6, 0.8) }, { label: "0.6|0⟩ − 0.8|1⟩", state: real(0.6, -0.8) }],
  },
  {
    title: { en: "Measuring changes the qubit", uk: "Вимірювання змінює кубіт" },
    body: {
      en: "After the answer 0 the qubit is in |0⟩. After 1 it is in |1⟩. Measure twice in a row without preparing it again and see.",
      uk: "Після відповіді 0 кубіт перебуває в |0⟩. Після 1 у |1⟩. Виміряй двічі поспіль, не готуючи заново, і переконайся.",
    },
    states: [{ label: "0.6|0⟩ + 0.8|1⟩", state: real(0.6, 0.8) }],
    once: true,
  },
  {
    title: { en: "The H gate", uk: "Вентиль H" },
    body: {
      en: "A gate changes the state without measuring it. H turns |0⟩ into |+⟩ = (|0⟩ + |1⟩)/√2 and |1⟩ into |−⟩ = (|0⟩ − |1⟩)/√2. On a sum, H acts on each term and the results add up, so terms with opposite signs cancel. That is why H twice brings you back. (√2 is the number whose square is 2, about 1.41.) Now try: H, measure, H, measure. The second H acts on whatever the measurement left.",
      uk: "Вентиль змінює стан без вимірювання. H перетворює |0⟩ на |+⟩ = (|0⟩ + |1⟩)/√2, а |1⟩ на |−⟩ = (|0⟩ − |1⟩)/√2. Якщо стан є сумою, H діє на кожен доданок, а результати додаються, тож доданки з протилежними знаками гасять один одного. Тому два H поспіль повертають кубіт у початковий стан. (√2 — це число, квадрат якого дорівнює 2, приблизно 1,41.) Тепер спробуй: H, виміряй, H, виміряй. Другий H діє на те, що залишило вимірювання.",
    },
    states: [{ label: "|0⟩", state: ZERO }, { label: "|1⟩", state: ONE }],
    gates: ["h"],
    once: true,
  },
];

const h = { name: "h" } as const;
const root3 = Math.sqrt(3);

const PRACTICE: readonly QuizTask[] = [
  {
    id: "minus-both", from: "One Qubit, task 1", kind: "percent", state: real(-3 / 5, -4 / 5), outcome: 0, amplitude: -3 / 5,
    ask: {
      en: "A qubit is in the state −3/5 |0⟩ − 4/5 |1⟩. What is the chance to measure 0?",
      uk: "Кубіт у стані −3/5 |0⟩ − 4/5 |1⟩. Яка ймовірність отримати 0?",
    },
    solution: { en: "(−3/5)² = 9/25 = 36%. The minus disappears when squared.", uk: "(−3/5)² = 9/25 = 36%. Мінус зникає після піднесення до квадрата." },
  },
  {
    id: "minus-one", from: "One Qubit, task 1", kind: "percent", state: real(3 / 5, -4 / 5), outcome: 1, amplitude: -4 / 5,
    ask: {
      en: "A qubit is in the state 3/5 |0⟩ − 4/5 |1⟩. What is the chance to measure 1?",
      uk: "Кубіт у стані 3/5 |0⟩ − 4/5 |1⟩. Яка ймовірність отримати 1?",
    },
    solution: { en: "(−4/5)² = 16/25 = 64%. Together with 36% for 0 this makes 100%.", uk: "(−4/5)² = 16/25 = 64%. Разом із 36% для 0 це 100%." },
  },
  {
    id: "roots", from: "One Qubit, task 1", kind: "percent", state: real(1 / root3, -Math.SQRT2 / root3), outcome: 0, amplitude: 1 / root3,
    ask: {
      en: "A qubit is in the state (1/√3)|0⟩ − (√2/√3)|1⟩. What is the chance to measure 0?",
      uk: "Кубіт у стані (1/√3)|0⟩ − (√2/√3)|1⟩. Яка ймовірність отримати 0?",
    },
    solution: { en: "(1/√3)² = 1/3, about 33%.", uk: "(1/√3)² = 1/3, приблизно 33%." },
  },
  {
    id: "twice", from: "Superposition and Measurement, task 1", kind: "count", start: ONE, outcome: 1, shots: 1000,
    circuit: [{ gate: h }, { gate: h }, "measure"],
    ask: {
      en: "Start in |1⟩. Apply H, then H again, then measure. In 1000 runs, how many times do you expect 1?",
      uk: "Почни з |1⟩. Застосуй H, потім ще раз H, потім виміряй. Скільки разів із 1000 випаде 1?",
    },
    solution: {
      en: "H makes |−⟩, the second H brings |1⟩ back. The two paths to |0⟩ cancel: all 1000 are 1.",
      uk: "H дає |−⟩, другий H повертає |1⟩. Два шляхи до |0⟩ гасять один одного: усі 1000 разів випаде 1.",
    },
  },
  {
    id: "peek-zero", from: "Superposition and Measurement, task 2", kind: "count", start: ZERO, outcome: 0, shots: 1000,
    circuit: [{ gate: h }, "measure", { gate: h, onlyIf: 0 }, "measure"],
    ask: {
      en: "Start in |0⟩. Apply H and measure. If you got 0, apply H again. Measure. In 1000 runs, about how many times do you expect the final answer to be 0?",
      uk: "Почни з |0⟩. Застосуй H і виміряй. Якщо вийшло 0, застосуй H ще раз. Виміряй. Скільки разів із 1000 у середньому остання відповідь буде 0?",
    },
    solution: {
      en: "Half of the runs give 1 and stay 1. The other half get H again and split in two. So on average 0 comes up in a quarter: about 250.",
      uk: "У половині запусків випадає 1, і далі нічого не змінюється. Інша половина отримує ще один H і ділиться навпіл. Тож у середньому 0 випадає в чверті запусків: приблизно 250.",
    },
  },
  {
    id: "peek-one", from: "Superposition and Measurement, task 3", kind: "count", start: ONE, outcome: 0, shots: 1000,
    slip: { answer: 250, verdict: "forgot-stopped" },
    circuit: [{ gate: h }, "measure", { gate: h, onlyIf: 1 }, "measure"],
    ask: {
      en: "Start in |1⟩. Apply H and measure. If you got 0, stop. If you got 1, apply H again and measure. (Measuring again after a 0 would give 0 anyway.) In 1000 runs, how many do you expect to end with 0?",
      uk: "Почни з |1⟩. Застосуй H і виміряй. Якщо вийшло 0, зупинись. Якщо 1, застосуй H ще раз і виміряй. (Повторне вимірювання після 0 все одно дало б 0.) Скільки запусків із 1000 у середньому завершаться результатом 0?",
    },
    solution: {
      en: "500 stop at 0. The other 500 get H again and split into 250 and 250. In total 750 end with 0.",
      uk: "500 зупиняються на 0. До інших 500 застосовуємо H, і вони діляться на 250 та 250. Разом результатом 0 завершуються 750.",
    },
  },
];

const round: Instruction[] = [{ gate: h, onlyIf: 0 }, "measure"];

const CHALLENGE: Task = {
  id: "three-rounds", from: "Superposition and Measurement, task 4", kind: "count", start: ZERO, outcome: 0, shots: 1000,
  circuit: [...round, ...round, ...round],
  ask: {
    en: "Start in |0⟩ with the classical bit at 0. Three times in a row: if the bit is 0, apply H; then measure and write the result into the bit. In 1000 runs, how many do you expect to end with 0?",
    uk: "Почни з |0⟩, класичний біт дорівнює 0. Тричі поспіль: якщо біт 0, застосуй H; потім виміряй і запиши результат у цей біт. Скільки запусків із 1000 у середньому завершаться результатом 0?",
  },
  solution: {
    en: "Once you get 1, nothing changes any more. To still have 0 you must get 0 three times, and each time only half the runs do: 500, then 250, then 125.",
    uk: "Щойно випала 1, далі нічого не змінюється. Щоб досі мати 0, треба отримати 0 тричі, і щоразу це вдається лише половині запусків: 500, потім 250, потім 125.",
  },
};

export const MEASUREMENT: Topic = {
  id: "measurement", title: "topicMeasurement", about: "aboutMeasurement", story: "storyMeasurement", source: QWORLD,
  lesson: LESSON, practice: PRACTICE, challenge: CHALLENGE,
};
