// Topic "Gates".
// Tasks are adapted from QWorld Bronze-Qiskit (Abuzer Yakaryilmaz), CC BY 4.0.
// The book draws a real qubit on a flat circle. An angle there is twice as big on the sphere,
// so a rotation by t on the circle is the gate ry(2t).
import { ONE, ZERO, type Gate } from "../sim/qubit";
import { QWORLD, real, type LessonStep, type QuizTask, type Task, type Text, type Topic } from "./task";

const x = { name: "x" } as const;
const z = { name: "z" } as const;
const h = { name: "h" } as const;
const turn = (circleDegrees: number): Gate => ({ name: "ry", angle: 2 * circleDegrees });
const plus = real(Math.SQRT1_2, Math.SQRT1_2);
const same = (label: string): Text => ({ en: label, uk: label });

const LESSON: readonly LessonStep[] = [
  {
    title: { en: "X swaps", uk: "X міняє амплітуди місцями" },
    body: {
      en: "A gate changes the state without measuring it. X swaps the two amplitudes: a|0⟩ + b|1⟩ becomes b|0⟩ + a|1⟩. So |0⟩ becomes |1⟩ and back. Watch the arrow turn.",
      uk: "Вентиль змінює стан, не вимірюючи його. X міняє місцями дві амплітуди: a|0⟩ + b|1⟩ стає b|0⟩ + a|1⟩. Тож |0⟩ стає |1⟩ і навпаки. Стеж, як обертається стрілка.",
    },
    states: [{ label: "|0⟩", state: ZERO }, { label: "0.6|0⟩ + 0.8|1⟩", state: real(0.6, 0.8) }],
    gates: ["x"],
  },
  {
    title: { en: "Z flips a sign", uk: "Z змінює знак" },
    body: {
      en: "Z leaves a alone and changes the sign of b. The chances of 0 and 1 stay the same, yet the arrow can move: |+⟩ becomes |−⟩ = (|0⟩ − |1⟩)/√2.",
      uk: "Z не чіпає a і змінює знак b. Ймовірності 0 і 1 не змінюються, але стрілка може зрушити: |+⟩ стає |−⟩ = (|0⟩ − |1⟩)/√2.",
    },
    states: [{ label: "|+⟩", state: plus }, { label: "0.6|0⟩ + 0.8|1⟩", state: real(0.6, 0.8) }],
    gates: ["z"],
  },
  {
    title: { en: "H mixes", uk: "H змішує" },
    body: {
      en: "H turns |0⟩ into |+⟩ = (|0⟩ + |1⟩)/√2 and |1⟩ into |−⟩ = (|0⟩ − |1⟩)/√2, and it turns them back. From |0⟩ or |1⟩, where the answer is certain, H makes a state with equal chances. From |+⟩ or |−⟩ it brings the certainty back.",
      uk: "H перетворює |0⟩ на |+⟩ = (|0⟩ + |1⟩)/√2, а |1⟩ на |−⟩ = (|0⟩ − |1⟩)/√2, і повертає назад. З |0⟩ чи |1⟩, де відповідь відома наперед, H робить стан із рівними ймовірностями. А з |+⟩ чи |−⟩ повертає певну відповідь.",
    },
    states: [{ label: "|0⟩", state: ZERO }, { label: "|1⟩", state: ONE }],
    gates: ["h"],
  },
  {
    title: { en: "Order can matter", uk: "Порядок може мати значення" },
    body: {
      en: "X then H, or H then X: does it matter? Start in |0⟩, try one order, prepare again, try the other. Compare where the arrow ends.",
      uk: "Спершу X, потім H, чи навпаки: є різниця? Почни з |0⟩, спробуй один порядок, приготуй знову, спробуй другий. Порівняй, де опиниться стрілка.",
    },
    states: [{ label: "|0⟩", state: ZERO }],
    gates: ["x", "h"],
  },
  {
    title: { en: "Turning", uk: "Поворот" },
    body: {
      en: "You can also turn the arrow by any angle. The textbook draws the amplitudes as a point (a, b) on a flat circle: |0⟩ is at 0°, |1⟩ at 90°. Turning |0⟩ by t gives cos t |0⟩ + sin t |1⟩. Move the slider.",
      uk: "Стрілку також можна повернути на будь-який кут. Підручник зображає амплітуди точкою (a, b) на плоскому колі: |0⟩ це 0°, |1⟩ це 90°. Поворот |0⟩ на кут t дає cos t |0⟩ + sin t |1⟩. Порухай повзунок.",
    },
    states: [],
    turn: true,
  },
  {
    title: { en: "Circle and sphere", uk: "Коло і сфера" },
    body: {
      en: "On the circle X, Z and H are mirrors. The sphere doubles every angle: |0⟩ and |1⟩ are 180° apart, and the same gates are half turns around an axis. Points (a, b) and (−a, −b), opposite on the circle, land on one point here: they are the same state. Turn the arrow, then try each gate.",
      uk: "На колі X, Z і H є дзеркалами. Сфера подвоює кожен кут: між |0⟩ і |1⟩ вже 180°, а ті самі вентилі повертають на пів оберту навколо осі. Точки (a, b) і (−a, −b), протилежні на колі, тут зливаються в одну: це той самий стан. Поверни стрілку й спробуй кожен вентиль.",
    },
    states: [],
    turn: true,
    gates: ["x", "z", "h"],
  },
];

const EITHER_ZERO: readonly Text[] = [
  same("|0⟩"), same("|1⟩"),
  { en: "|0⟩ or |1⟩: it depends on M", uk: "|0⟩ або |1⟩: залежить від M" },
  { en: "It stays |+⟩", uk: "Лишиться |+⟩" },
];

const PRACTICE: readonly QuizTask[] = [
  {
    id: "x-h", from: "Hadamard Operator, task 1", kind: "count", start: ZERO, outcome: 0, shots: 10000,
    circuit: [{ gate: x }, { gate: h }, "measure"],
    ask: {
      en: "Start in |0⟩. Apply X, then H, then measure. In 10000 runs, about how many times do you expect 0?",
      uk: "Почни з |0⟩. Застосуй X, потім H, потім виміряй. Скільки разів із 10000 у середньому випаде 0?",
    },
    solution: {
      en: "X gives |1⟩, H turns it into |−⟩. Both chances are one half, so about 5000.",
      uk: "X дає |1⟩, H перетворює його на |−⟩. Обидві ймовірності дорівнюють половині, тож приблизно 5000.",
    },
  },
  {
    id: "x-h-h", from: "Hadamard Operator, task 1", kind: "count", start: ZERO, outcome: 0, shots: 10000,
    circuit: [{ gate: x }, { gate: h }, { gate: h }, "measure"],
    ask: {
      en: "Start in |0⟩. Apply X, then H twice, then measure. In 10000 runs, how many times do you get 0?",
      uk: "Почни з |0⟩. Застосуй X, потім двічі H, потім виміряй. Скільки разів із 10000 випаде 0?",
    },
    solution: {
      en: "H twice does nothing, so the qubit is still in |1⟩. Not a single 0.",
      uk: "Два H поспіль нічого не змінюють, тож кубіт досі в |1⟩. 0 не випаде жодного разу.",
    },
  },
  {
    id: "h-z-h", from: "Reflections, task 1", kind: "count", start: ZERO, outcome: 1, shots: 1000,
    circuit: [{ gate: h }, { gate: z }, { gate: h }, "measure"],
    ask: {
      en: "Start in |0⟩. Apply H, then Z, then H, then measure. In 1000 runs, how many times do you get 1?",
      uk: "Почни з |0⟩. Застосуй H, потім Z, потім H і виміряй. Скільки разів із 1000 випаде 1?",
    },
    solution: {
      en: "H gives |+⟩, Z turns it into |−⟩, H brings |−⟩ to |1⟩. All 1000. Without Z it would be none.",
      uk: "H дає |+⟩, Z перетворює його на |−⟩, а H переводить |−⟩ в |1⟩. Одиниця випаде всі 1000 разів. Без Z вона не випала б жодного разу.",
    },
  },
  {
    id: "m-zero", from: "Operations on the Unit Circle, task 1", kind: "choice", options: EITHER_ZERO, correct: 2,
    demos: [
      { label: { en: "M = H, twice", uk: "M = H, двічі" }, start: ZERO, circuit: [h, h] },
      { label: { en: "M = turn by 45°, twice", uk: "M = поворот на 45°, двічі" }, start: ZERO, circuit: [turn(45), turn(45)] },
    ],
    ask: {
      en: "An operator M turns |0⟩ into |+⟩. You apply M once more. M uses only real numbers, so the state stays on the circle of amplitudes. What can the state be now?",
      uk: "Оператор M перетворює |0⟩ на |+⟩. M застосовують ще раз. M містить лише дійсні числа, тому стан лишається на колі амплітуд. Яким тепер може бути стан?",
    },
    solution: {
      en: "On the circle two kinds of operator do the first step. A reflection (H) brings you back to |0⟩. A rotation by 45° carries on to |1⟩.",
      uk: "На колі такий перший крок можуть зробити оператори двох видів. Відображення (H) повертає стан у |0⟩. Поворот на 45° веде далі, до |1⟩.",
    },
  },
  {
    id: "m-one", from: "Operations on the Unit Circle, task 2", kind: "choice", correct: 0,
    options: [
      { en: "|1⟩ or −|0⟩: it depends on M", uk: "|1⟩ або −|0⟩: залежить від M" },
      same("|1⟩"), same("−|0⟩"),
      { en: "It stays |−⟩", uk: "Лишиться |−⟩" },
    ],
    demos: [
      { label: { en: "M = H, twice", uk: "M = H, двічі" }, start: ONE, circuit: [h, h] },
      { label: { en: "M = turn by −135°, twice", uk: "M = поворот на −135°, двічі" }, start: ONE, circuit: [turn(-135), turn(-135)] },
    ],
    ask: {
      en: "An operator M turns |1⟩ into |−⟩. You apply M once more. M uses only real numbers, so the state stays on the circle of amplitudes. What can the state be now?",
      uk: "Оператор M перетворює |1⟩ на |−⟩. M застосовують ще раз. M містить лише дійсні числа, тому стан лишається на колі амплітуд. Яким тепер може бути стан?",
    },
    solution: {
      en: "A reflection (H) brings you back to |1⟩. A rotation by −135° goes on to −|0⟩, which no measurement can tell from |0⟩.",
      uk: "Відображення (H) повертає в |1⟩. Поворот на −135° веде далі, до −|0⟩, який жодне вимірювання не відрізнить від |0⟩.",
    },
  },
  {
    id: "mirror", from: "Reflections, task 3", kind: "choice", correct: 0,
    options: [same("X"), same("Z"), same("H"), { en: "None of them", uk: "Жоден із них" }],
    demos: [
      { label: same("X"), start: real(0.6, 0.8), circuit: [x] },
      { label: same("Z"), start: real(0.6, 0.8), circuit: [z] },
      { label: same("H"), start: real(0.6, 0.8), circuit: [h] },
    ],
    ask: {
      en: "On the flat circle of amplitudes (a, b), which gate is the mirror reflection over the line b = a?",
      uk: "На плоскому колі амплітуд (a, b): який вентиль є дзеркальним відображенням відносно прямої b = a?",
    },
    solution: {
      en: "Mirroring over b = a swaps a and b. That is X, with the matrix [[0,1],[1,0]].",
      uk: "Відображення відносно b = a міняє a та b місцями. Це X з матрицею [[0,1],[1,0]].",
    },
  },
  {
    id: "turn-120", from: "Operations on the Unit Circle, rotation example", kind: "count", start: ZERO, outcome: 0, shots: 1000,
    circuit: [{ gate: turn(120) }, "measure"],
    ask: {
      en: "Start in |0⟩ and turn the state by 120° (2π/3) on the circle of amplitudes. In 1000 runs, about how many times do you expect 0?",
      uk: "Почни з |0⟩ і поверни стан на 120° (2π/3) на колі амплітуд. Скільки разів із 1000 у середньому випаде 0?",
    },
    solution: {
      en: "The state is (cos 120°, sin 120°) = (−1/2, √3/2). The chance of 0 is (−1/2)² = 1/4: about 250.",
      uk: "Стан дорівнює (cos 120°, sin 120°) = (−1/2, √3/2). Ймовірність 0: (−1/2)² = 1/4, тобто приблизно 250.",
    },
  },
];

const CHALLENGE: Task = {
  id: "reflection-recipe", from: "Reflections, extra task 4", kind: "choice", correct: 0,
  options: [
    { en: "Z first, then turn by 2θ", uk: "Спершу Z, потім поворот на 2θ" },
    { en: "Turn by 2θ first, then Z", uk: "Спершу поворот на 2θ, потім Z" },
    { en: "Z first, then turn by θ", uk: "Спершу Z, потім поворот на θ" },
    { en: "X first, then turn by θ", uk: "Спершу X, потім поворот на θ" },
  ],
  demos: [
    { label: { en: "H itself (θ = 22.5°)", uk: "Сам H (θ = 22,5°)" }, start: real(0.6, 0.8), circuit: [h] },
    { label: { en: "Z, then turn by 45°", uk: "Z, потім поворот на 45°" }, start: real(0.6, 0.8), circuit: [z, turn(45)] },
    { label: { en: "Turn by 45°, then Z", uk: "Поворот на 45°, потім Z" }, start: real(0.6, 0.8), circuit: [turn(45), z] },
  ],
  ask: {
    en: "Ref(θ) reflects the circle over the line at angle θ. How can you build it from Z and a rotation?",
    uk: "Ref(θ) відображає коло відносно прямої під кутом θ. Як скласти його з Z і повороту?",
  },
  solution: {
    en: "Z reflects over the horizontal line. Turning by 2θ afterwards moves that mirror to the angle θ. Check with H, where θ = 22.5°: Z, then a turn by 45°.",
    uk: "Z відображає відносно горизонтальної прямої. Поворот на 2θ після цього переносить дзеркало на кут θ. Перевір на H, де θ = 22,5°: Z, потім поворот на 45°.",
  },
};

export const GATES: Topic = {
  id: "gates", title: "topicGates", about: "aboutGates", story: "storyGates", source: QWORLD,
  lesson: LESSON, practice: PRACTICE, challenge: CHALLENGE,
};
