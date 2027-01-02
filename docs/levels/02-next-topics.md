# Наступні теми: від одного кубіта до перших квантових програм

> Чернетка (ШІ). Не перевірена на людях. Фізику порахував лише автор чернетки; `quantum-verifier` і `slop-checker` ще не запускалися.
> Усі тексти й задачі наші, з підручників нічого не взято. Джерела про труднощі взяті з [research/02](../research/02-difficulties.md) та [research/09](../research/09-learner-feedback.md) (зведення ШІ; оригінали перед цитуванням треба перевірити).
> PLAN.md каже брати задачі теми «Кубіт» лише з відкритих підручників. Тут вони власні, тож це вирішує команда.

## 0. Що треба знати перед кодом

**Порядок тем:** `qubit`, `measurement`, `gates`, `phase`, `spy`, `write`, `two`, `entangle`, `algorithms`.

**Без нового коду працюють** задачі `percent`, `count`, `choice` для одного кубіта, а також `choice` з `demos: []` для двох кубітів. Треба лише розширити `Topic["id" | "title" | "about" | "story"]`, `strings.ts` і `TOPICS`.

**Новий код:**

1. **Власне джерело.** `TopicPage` завжди пише «adapted from». Для наших задач (`from: ""`) цей рядок треба ховати, як для Autopilot. Нижче `source: OURS`.
2. **`why` (необовʼязково).** `why?: readonly (Text | null)[]` поруч з `options`: підказка для кожного хибного варіанта, `null` для правильного. Без поля лишається `fbNoDemo`.
3. **Задача `write`** (теми `write`, `two`, `entangle`, `algorithms`):

```ts
| { kind: "write"; qubits: 1 | 2; allowed: readonly string[]; maxLines: number;
    tests: readonly { start: State | Pair; goal: State | Pair }[];
    frame?: { before: readonly string[]; after: readonly string[] } }
```

4. **Два кубіти:** `type Pair = readonly [number, number, number, number]` у порядку `00, 01, 10, 11`. Досить дійсних чисел, бо є лише `x`, `z`, `h`, `cx`.
5. **Урок для пари:** `{ title, body, start: Pair, lines: readonly string[], once?: true }`. `lines` стають кнопками. Є також кнопки «виміряти кубіт 0», «виміряти кубіт 1», «приготувати знову», «100 запусків».
6. **Картинка замість сфери:** чотири стовпчики зі знаком. Угору плюс, униз мінус, під кожним імовірність (квадрат висоти). Сферу в темах `two`, `entangle`, `algorithms` ховати.

**Порядок цифр (як у Qiskit):** у `01` права цифра це кубіт 0. Тобто `qc.x(0)` переводить `00` в `01`.

**Білий список `write`** (`course/parse.ts`). Жодного `eval`. Кожен рядок має повністю збігтися з одним зі зразків (після команди можна `# коментар`); порожні рядки й коментарі пропускаються:

```
^qc\.([hxyzs])\(([01])\)
^qc\.cx\(([01]), ?([01])\)      (два різні номери)
```

Вентиля `cz` немає: знак `11` міняють рядки `h(1), cx(0, 1), h(1)`. Для `qubits: 1` номер лише `0`, а `cx` заборонений. Не більше 500 символів і 12 вентилів.

Кожне завдання `write` задає свої `allowed` і `maxLines`, і код їх перевіряє: інакше `x` розвʼязав би задачу «лише h і z». Там, де стовпчики зі знаком, `y` та `s` не дозволяти: знадобилися б комплексні числа. Помилка називає номер рядка:

```ts
badLine: { en: "Line {n} is not a command this task allows.", uk: "Рядок {n}: такої команди в цьому завданні немає." }
tooLong: { en: "Use at most {n} lines.", uk: "Не більше {n} рядків." }
```

**Перевірка мети:** кожен тест проходить, якщо стан збігається з `goal` з точністю до спільного множника (`|⟨goal|стан⟩|² = 1`).

**Прогноз у `write`:** запуск закритий, доки гравець не відповів на запитання задачі. Відповідь обовʼязкова, зараховується лише за правильної відповіді й досягнутої мети. Нова програма означає новий прогноз. Для одного кубіта це «куди ця програма переведе інший старт S?», де S випадковий з `|+⟩, |−⟩, |+i⟩, |−i⟩` (крім стартів із тестів), а відповідей шість (як в Autopilot).

Нижче використано `same(label)` з `gates.ts`.

---

## A. «Кубіт» (`qubit`)

- **Мета:** гравець відрізняє допустимий стан від недопустимого і знає, що дає одне вимірювання.
- **Хибні уявлення:** «a + b = 1» (наше припущення); «один результат показує стан» (близьке: гравці дбали лише про результат, [Qupcakery](https://par.nsf.gov/servlets/purl/10432370), школярі).
- **Старт та інструменти:** сфера, вимірювання, повзунок.
- **Перемога:** усі задачі й виклик.
- **Прогноз:** перед кожною відповіддю; демонстрації відкриваються після неї.
- **Як перевіримо:** після теми «Вентилі» усно: «чи може бути стан 0.5|0⟩ + 0.5|1⟩ і чому?». Рахуємо, хто пояснює через квадрати.

```ts
topicQubit: { en: "The qubit", uk: "Кубіт" }
aboutQubit: { en: "Two numbers inside, one bit out.", uk: "Усередині два числа, назовні один біт." }
storyQubit: { en: "Meet the thing you will program.", uk: "Познайомся з тим, що будеш програмувати." }

const LESSON = [
  { title: { en: "More than two settings", uk: "Більше ніж два положення" },
    body: { en: "An ordinary bit is 0 or 1. Here is a third choice. Press “100 shots” on each. What is different about the third?",
            uk: "Звичайний біт це 0 або 1. Тут є третій варіант. Натисни «100 запусків» для кожного. Чим відрізняється третій?" },
    states: [{ label: "|0⟩", state: ZERO }, { label: "|1⟩", state: ONE }, { label: "0.6|0⟩ + 0.8|1⟩", state: real(0.6, 0.8) }] },
  { title: { en: "One answer", uk: "Одна відповідь" },
    body: { en: "Measure once. Measure again without preparing. Can you get 0.6 and 0.8 back from what you saw?",
            uk: "Виміряй раз. Виміряй ще, не готуючи заново. Чи можна з побаченого дізнатися числа 0.6 і 0.8?" },
    states: [{ label: "0.6|0⟩ + 0.8|1⟩", state: real(0.6, 0.8) }], once: true },
  { title: { en: "The rule of squares", uk: "Правило квадратів" },
    body: { en: "Move the slider. Watch a² + b². Here a and b are ordinary real numbers; together they are the state.",
            uk: "Рухай повзунок. Стеж за a² + b². Тут a і b звичайні дійсні числа; разом вони і є станом." },
    states: [], turn: true },
  { title: { en: "Many copies", uk: "Багато копій" },
    body: { en: "Run 100 shots on each state. The counts tell you about a² and b². What do they hide?",
            uk: "Зроби 100 запусків для кожного стану. Підрахунки розповідають про a² і b². Що вони приховують?" },
    states: [{ label: "0.6|0⟩ + 0.8|1⟩", state: real(0.6, 0.8) }, { label: "0.6|0⟩ − 0.8|1⟩", state: real(0.6, -0.8) }] },
];

const PRACTICE = [
  { id: "qubit-missing", from: "", kind: "percent", state: real(0.8, -0.6), outcome: 1, amplitude: -0.6,
    ask: { en: "A qubit is 0.8|0⟩ + b|1⟩. You are not told b. What is the chance to measure 1?",
           uk: "Стан кубіта 0.8|0⟩ + b|1⟩. Число b невідоме. Яка ймовірність отримати 1?" },
    solution: { en: "The chances add up to 1. The chance of 0 is 0.64, so the chance of 1 is 36%.",
                uk: "Ймовірності в сумі дають 1. Для 0 це 0.64, тож для 1 це 36%." } },
  { id: "qubit-valid", from: "", kind: "choice", demos: [], correct: 2,
    options: [same("0.5|0⟩ + 0.5|1⟩"), same("0.7|0⟩ + 0.3|1⟩"), same("0.6|0⟩ − 0.8|1⟩"), same("1|0⟩ + 1|1⟩")],
    why: [
      { en: "Square both and add: 0.5, not 1.", uk: "Піднеси обидва до квадрата й додай: 0.5, а не 1." },
      { en: "0.7 + 0.3 is 1, but the rule is about squares.", uk: "0.7 + 0.3 дорівнює 1, але правило про квадрати." },
      null,
      { en: "The squares add up to 2.", uk: "Сума квадратів дорівнює 2." }],
    ask: { en: "Which of these can be the state of a qubit?", uk: "Що з цього може бути станом кубіта?" },
    solution: { en: "0.36 + 0.64 = 1. A minus sign is allowed.", uk: "0.36 + 0.64 = 1. Мінус дозволений." } },
  { id: "qubit-one-shot", from: "", kind: "choice", demos: [], correct: 3,
    options: [
      { en: "The state was |1⟩", uk: "Стан був |1⟩" },
      { en: "1 was more likely than 0", uk: "1 була ймовірніша за 0" },
      { en: "a was 0", uk: "a дорівнювало 0" },
      { en: "b was not 0", uk: "b не дорівнювало 0" }],
    why: [
      { en: "Many states can answer 1.", uk: "Результат 1 можуть дати багато станів." },
      { en: "Unlikely results happen too.", uk: "Малоймовірні результати теж трапляються." },
      { en: "With a not 0 you can still get 1.", uk: "1 може випасти й тоді, коли a не нуль." },
      null],
    ask: { en: "A friend prepares one qubit and does not say how. You measure it once and get 1. What do you know for certain?",
           uk: "Друг готує один кубіт і не каже як. Ти вимірюєш його один раз і отримуєш 1. Що ти знаєш напевно?" },
    solution: { en: "Only that 1 was possible, so b was not 0.", uk: "Лише те, що 1 була можлива, тобто b не нуль." } },
  { id: "qubit-twice", from: "", kind: "count", start: real(0.6, 0.8), circuit: ["measure", "measure"], outcome: 0, shots: 1000,
    ask: { en: "Prepare 0.6|0⟩ + 0.8|1⟩, measure, then measure again. In 1000 runs, about how many end with 0?",
           uk: "Приготуй 0.6|0⟩ + 0.8|1⟩, виміряй і виміряй ще раз. Скільки запусків із 1000 у середньому закінчаться на 0?" },
    solution: { en: "The first measurement gives 0 in about 360 runs. The second repeats the first, so 360.",
                uk: "Перше вимірювання дає 0 приблизно у 360 запусках. Друге повторює перше, тож 360." } },
];

const h = { name: "h" } as const;
const CHALLENGE = { id: "qubit-hidden", from: "", kind: "choice", correct: 1,
  options: [
    same("0.6|0⟩ + 0.8|1⟩  /  0.6|0⟩ − 0.8|1⟩"),
    same("0.6|0⟩ + 0.8|1⟩  /  −0.6|0⟩ − 0.8|1⟩"),
    same("0.6|0⟩ + 0.8|1⟩  /  0.8|0⟩ + 0.6|1⟩"),
    { en: "Every pair can be told apart", uk: "Кожну пару можна розрізнити" }],
  demos: [
    { label: same("H: 0.6, 0.8"), start: real(0.6, 0.8), circuit: [h] },
    { label: same("H: 0.6, −0.8"), start: real(0.6, -0.8), circuit: [h] },
    { label: same("H: −0.6, −0.8"), start: real(-0.6, -0.8), circuit: [h] }],
  ask: { en: "You get as many copies as you like. Which two expressions can no measurement ever tell apart?",
         uk: "Копій можна взяти скільки завгодно. Які два записи не розрізнить жодне вимірювання?" },
  solution: { en: "Flipping both signs changes no chance in any measurement: it is the same state. One flipped sign shows up after H.",
              uk: "Зміна обох знаків не змінює ймовірностей у жодному вимірюванні: це той самий стан. Один змінений знак видно після H." } };
```

**Показати математику:** `P(0) = |a|², P(1) = |b|², |a|² + |b|² = 1`.

---

## B. «Напиши власну схему» (`write`)

- **Мета:** гравець пише рядки, які виконуються згори вниз, і передбачає їхню дію.
- **Хибне уявлення:** порядок рядків не важливий (наше припущення). Повʼязаний біль: важко зрозуміти, чи схема робить задумане ([опитування розробників](https://arxiv.org/pdf/2203.16969), 4 респонденти, не новачки).
- **Старт та інструменти:** `|0⟩`, поле для рядків, перелік дозволених команд поруч.
- **Перемога:** мета досягнута і прогноз правильний.
- **Прогноз:** куди програма переведе другий старт (див. розділ 0).
- **Як перевіримо:** на папері, без редактора: «напиши два рядки, що дають |−⟩» і «що буде, якщо їх поміняти?».

```ts
topicWrite: { en: "Write your own circuit", uk: "Напиши власну схему" }
aboutWrite: { en: "Type the gates yourself.", uk: "Набирай вентилі сам." }
storyWrite: { en: "No more buttons. Your lines move the qubit.", uk: "Кнопок більше немає. Кубітом рухають твої рядки." }

const LESSON = [
  { title: { en: "A button is a line", uk: "Кнопка це рядок" },
    body: { en: "Press X, then open “The same in Qiskit” and read the new line. The 0 is the number of the qubit.",
            uk: "Натисни X, відкрий «Те саме у Qiskit» і прочитай новий рядок. 0 це номер кубіта." },
    states: [{ label: "|0⟩", state: ZERO }], gates: ["x"] },
  { title: { en: "Read before you press", uk: "Прочитай, перш ніж тиснути" },
    body: { en: "Say where qc.h(0) will send the arrow. Then press H. Press it once more.",
            uk: "Скажи, куди qc.h(0) переведе стрілку. Тоді натисни H. Натисни ще раз." },
    states: [{ label: "|0⟩", state: ZERO }, { label: "|1⟩", state: ONE }], gates: ["h"] },
  { title: { en: "Top to bottom", uk: "Згори вниз" },
    body: { en: "Lines run one after another. Try X then H. Prepare again and try H then X.",
            uk: "Рядки виконуються по черзі. Спробуй X, потім H. Приготуй знову: H, потім X." },
    states: [{ label: "|0⟩", state: ZERO }], gates: ["x", "h"] },
];

const PRACTICE = [
  { id: "write-no-x", from: "", kind: "write", qubits: 1, allowed: ["h", "z"], maxLines: 3,
    tests: [{ start: ZERO, goal: ONE }],
    ask: { en: "Get from |0⟩ to |1⟩. You have only h and z.", uk: "Переведи |0⟩ в |1⟩. Є лише h і z." },
    solution: { en: "h, z, h. H moves to the side, Z turns, H brings it down.", uk: "h, z, h. H виводить убік, Z повертає, H опускає вниз." } },
  { id: "write-minus", from: "", kind: "write", qubits: 1, allowed: ["x", "h"], maxLines: 2,
    tests: [{ start: ZERO, goal: MINUS }],
    ask: { en: "Make |−⟩ from |0⟩.", uk: "Зроби |−⟩ з |0⟩." },
    solution: { en: "x, then h. The other order gives |+⟩.", uk: "x, потім h. Інший порядок дає |+⟩." } },
  { id: "write-minus-i", from: "", kind: "write", qubits: 1, allowed: ["h", "s"], maxLines: 4,
    tests: [{ start: ZERO, goal: MINUS_I }],
    ask: { en: "Make |−i⟩ from |0⟩.", uk: "Зроби |−i⟩ з |0⟩." },
    solution: { en: "h, s, s, s. Three quarter turns from |+⟩.", uk: "h, s, s, s. Три чверті оберту від |+⟩." } },
  { id: "write-read", from: "", kind: "choice", demos: [], correct: 1,
    options: [same("h(0), h(0)"), same("h(0), s(0), s(0), h(0)"), same("x(0), h(0), h(0), x(0)"), same("z(0), x(0), x(0)")],
    ask: { en: "Start in |0⟩. Which program always measures 1?", uk: "Старт |0⟩. Яка програма завжди дає 1?" },
    solution: { en: "Two s make z, and h z h acts like x. The other three end in |0⟩.", uk: "Два s дають z, а h z h діє як x. Решта три закінчуються в |0⟩." } },
];

const CHALLENGE = { id: "write-build-x", from: "", kind: "write", qubits: 1, allowed: ["h", "s"], maxLines: 4,
  tests: [{ start: ZERO, goal: ONE }, { start: PLUS, goal: PLUS }],
  ask: { en: "X is broken. Build it from h and s. Your program must send |0⟩ to |1⟩ and leave |+⟩ where it is.",
         uk: "X зламався. Збери його з h та s. Програма має переводити |0⟩ в |1⟩, а |+⟩ лишати на місці." },
  solution: { en: "h, s, s, h. Two s make z, and h z h is x.", uk: "h, s, s, h. Два s дають z, а h z h це x." } };
```

**Відгук на недосягнуту мету:** «Not there yet. The arrow is at {ket}.» / «Ще ні. Стрілка в {ket}.»
**Показати математику:** на папері матриці множать у зворотному порядку: `h, потім x` це `X·H|ψ⟩`.

---

## C. «Два кубіти» (`two`)

- **Мета:** гравець передбачає, що зробить `cx` з кожним із чотирьох стовпчиків.
- **Хибне уявлення:** «контрольний кубіт CNOT ніколи не змінюється», перенесене на суперпозиції ([Plueger та ін.](https://arxiv.org/pdf/2604.16624)). Це виклик.
- **Старт та інструменти:** `00`, чотири стовпчики, `x`, `h`, `cx`.
- **Перемога:** усі задачі й виклик.
- **Прогноз:** вибір стовпчиків до запуску.
- **Як перевіримо:** нова схема на папері (`x(0), cx(1,0)`, відповідь `01`) і керування у суперпозиції.

```ts
topicTwo: { en: "Two qubits", uk: "Два кубіти" }
aboutTwo: { en: "Four results, and a gate that joins them.", uk: "Чотири результати і вентиль, що їх повʼязує." }
storyTwo: { en: "A sphere shows one qubit. For two you need another picture.", uk: "Сфера показує один кубіт. Для двох потрібна інша картинка." }

const LESSON = [
  { title: { en: "Four places", uk: "Чотири місця" },
    body: { en: "Two qubits give four results. Flip each qubit and watch the bar move. The right digit is qubit 0.",
            uk: "Два кубіти дають чотири результати. Перевертай кожен і стеж за стовпчиком. Права цифра це кубіт 0." },
    start: [1, 0, 0, 0], lines: ["qc.x(0)", "qc.x(1)"] },
  { title: { en: "Splitting", uk: "Розщеплення" },
    body: { en: "Apply h to one qubit, then the other. Then prepare again and press x(0) first. Which bars point down?",
            uk: "Застосуй h до одного кубіта, потім до другого. Тоді приготуй знову й спершу натисни x(0). Які стовпчики дивляться вниз?" },
    start: [1, 0, 0, 0], lines: ["qc.x(0)", "qc.h(0)", "qc.h(1)"] },
  { title: { en: "One looks at the other", uk: "Один дивиться на другого" },
    body: { en: "Press cx(0, 1) on 00. Then prepare again, press x(0), then cx(0, 1) again. This gate is called CNOT: qubit 0 controls, qubit 1 is the target.",
            uk: "Натисни cx(0, 1) на 00. Потім приготуй знову, натисни x(0), тоді ще раз cx(0, 1). Це вентиль CNOT: кубіт 0 керує, кубіт 1 є ціллю." },
    start: [1, 0, 0, 0], lines: ["qc.x(0)", "qc.cx(0, 1)"] },
  { title: { en: "Bars trade places", uk: "Стовпчики міняються" },
    body: { en: "Here two bars have different heights. Which two will cx swap? Press it twice.",
            uk: "Тут два стовпчики різної висоти. Які два поміняє cx? Натисни двічі." },
    start: [0.6, 0.8, 0, 0], lines: ["qc.cx(0, 1)"] },
];

const PRACTICE = [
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

const CHALLENGE = { id: "two-kickback", from: "", kind: "choice", demos: [], correct: 2,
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
              uk: "Тут cx змінив знак у керівному кубіті, а не в цілі: |+⟩ став |−⟩, а h переводить |−⟩ в 1." } };
```

**Показати математику:** `cx(0,1)` міняє амплітуди `01` та `11`. Для виклику: `|−⟩ ⊗ |+⟩` переходить у `|−⟩ ⊗ |−⟩` (запис `кубіт 1 ⊗ кубіт 0`).

---

## D. «Заплутаність» (`entangle`)

- **Мета:** гравець бачить стан пари, який не розкладається на два окремі кубіти.
- **Хибні уявлення:** «це просто дві однакові монетки» і «вимірювання одного передає повідомлення іншому» (наші припущення). Сфера заплутаність не показує ([Qerimi та ін.](https://arxiv.org/pdf/2409.17197), оцінки експертів).
- **Старт та інструменти:** `00`, чотири стовпчики, `x`, `z`, `h`, `cx`, вимірювання одного кубіта.
- **Перемога:** задачі й виклик.
- **Прогноз:** перед кожним запуском вибрати можливі результати.
- **Як перевіримо:** показати новий набір із чотирьох стовпчиків і спитати «чи це два окремі кубіти?»; спитати, що бачить Боб, коли Аліса вимірює.

```ts
topicEntangle: { en: "Entanglement", uk: "Заплутаність" }
aboutEntangle: { en: "One state for two qubits.", uk: "Один стан на двох." }
storyEntangle: { en: "Alice takes one qubit, Bob takes the other.", uk: "Аліса бере один кубіт, Боб другий." }

const R = Math.SQRT1_2;
const LESSON = [
  { title: { en: "Two lines", uk: "Два рядки" },
    body: { en: "Press h(0), then cx(0, 1). Which bars are left? Run 100 shots.",
            uk: "Натисни h(0), потім cx(0, 1). Які стовпчики лишилися? Зроби 100 запусків." },
    start: [1, 0, 0, 0], lines: ["qc.h(0)", "qc.cx(0, 1)"] },
  { title: { en: "Measure one", uk: "Виміряй один" },
    body: { en: "Measure only qubit 0. Watch all the bars. What will qubit 1 say now? Check it.",
            uk: "Виміряй лише кубіт 0. Стеж за всіма стовпчиками. Що тепер скаже кубіт 1? Перевір." },
    start: [R, 0, 0, R], lines: [], once: true },
  { title: { en: "Not two separate qubits", uk: "Не два окремі кубіти" },
    body: { en: "Try to get only 00 and 11 with h and x. It cannot be done: this state cannot be split into a separate state for each qubit. This is called entanglement. This state is a Bell state.",
            uk: "Спробуй отримати лише 00 та 11 через h і x. Не вийде: цей стан не можна розкласти на окремий стан кожного кубіта. Це називають заплутаністю. Цей стан є станом Белла." },
    start: [1, 0, 0, 0], lines: ["qc.x(0)", "qc.x(1)", "qc.h(0)", "qc.h(1)"] },
  { title: { en: "Ask another question", uk: "Постав інше запитання" },
    body: { en: "Apply h to both qubits of the Bell pair. Do the two answers still agree? A box that hands out pairs of qubits in state 00 or 11 would not: after h on both it gives all four.",
            uk: "Застосуй h до обох кубітів пари Белла. Відповіді й далі збігаються? Скринька, що видає пари кубітів у стані 00 або 11, так не вміє: після h на обох вона дає всі чотири." },
    start: [R, 0, 0, R], lines: ["qc.h(0)", "qc.h(1)"] },
];

const PRACTICE = [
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

const CHALLENGE = { id: "ent-singlet", from: "", kind: "write", qubits: 2, allowed: ["h", "x", "z", "cx"], maxLines: 6,
  tests: [{ start: [1, 0, 0, 0], goal: [0, R, -R, 0] }],
  ask: { en: "Make (|01⟩ − |10⟩)/√2 from 00.", uk: "Зроби (|01⟩ − |10⟩)/√2 з 00." },
  solution: { en: "One way: h(0), z(0), x(1), cx(0, 1). A minus in front of both bars is the same state.",
              uk: "Один зі шляхів: h(0), z(0), x(1), cx(0, 1). Мінус перед обома стовпчиками дає той самий стан." } };
```

**Прогноз у виклику:** «Add x(0) before your first line. Which results can appear?» / «Додай x(0) перед першим рядком. Які результати можливі?» (чотири прапорці; правильну множину рахує симулятор).

**Виклик без редактора** (`choice`, `correct: 2`), те саме запитання «Which program makes (|01⟩ − |10⟩)/√2?» / «Яка програма робить (|01⟩ − |10⟩)/√2?»:

1. `h(0), cx(0, 1), z(0)`
2. `h(0), x(1), cx(0, 1)`
3. `x(0), h(0), x(1), cx(0, 1)`
4. `x(1), cx(0, 1), h(0)`

**Показати математику:** два окремі кубіти завжди дають `a00·a11 = a01·a10`. Для пари Белла `½ ≠ 0`. Стовпчики зі знаком повні лише тому, що тут усі амплітуди дійсні.

---

## E. «Перші алгоритми» (`algorithms`): Дойч і Гровер на 2 кубітах

Гровера взято замість телепортації: вистачає тих самих чотирьох стовпчиків. Телепортації потрібні три кубіти, вісім стовпчиків і керування за результатом вимірювання.

- **Мета:** гравець бачить, як прихований знак стає видимим результатом.
- **Хибне уявлення:** «квантовий компʼютер пробує всі відповіді одразу й читає їх» (наше припущення).
- **Старт та інструменти:** чотири стовпчики, скринька з прихованими рядками (оракул), `x`, `h`, `cx`.
- **Перемога:** задачі й виклик.
- **Прогноз:** результат кубіта 0 або стовпчик, що зміниться, до запуску.
- **Як перевіримо:** запитати «чи дізнався Дойч f(0)?» і «що дасть вимірювання одразу після оракула?».
- **Чесно про межі** (показати гравцеві): це іграшкові приклади. Скриньку з відповіддю хтось уже побудував, і на двох кубітах практичної вигоди немає.

Чотири скриньки Дойча (кубіт 0 вхід, кубіт 1 помічник): `f=0`: нічого; `f=1`: `x(1)`; `f(x)=x`: `cx(0, 1)`; `f(x)=не x`: `cx(0, 1), x(1)`.
Повна схема: `x(1), h(0), h(1), [скринька], h(0)`.

Рядки `box` і `mirror` в уроці це кнопки, а не команди білого списку. Вміст `box` вибирається навмання й прихований: у кроках 1–2 одна з чотирьох скриньок Дойча (кнопка «інша скринька» міняє її), у кроках 3–4 одна з чотирьох позначених карток.

```ts
topicAlgorithms: { en: "First algorithms", uk: "Перші алгоритми" }
aboutAlgorithms: { en: "Ask a sealed box one clever question.", uk: "Постав закритій скриньці одне хитре запитання." }
storyAlgorithms: { en: "Your first programs that learn something.", uk: "Твої перші програми, які щось дізнаються." }

const LESSON = [
  { title: { en: "A sealed box", uk: "Закрита скринька" },
    body: { en: "The box turns an input x into f(x). Do f(0) and f(1) match? Feed it 0, then 1. With qubit 1 starting at 0, it shows f(x). How many times did you have to ask?",
            uk: "Скринька перетворює вхід x на f(x). Чи однакові f(0) та f(1)? Подай 0, потім 1. Якщо кубіт 1 спочатку 0, він покаже f(x). Скільки разів довелося питати?" },
    start: [1, 0, 0, 0], lines: ["qc.x(0)", "box"] },
  { title: { en: "Ask once", uk: "Запитай один раз" },
    body: { en: "Ask with a split input: press the lines in order. Then press “another box” and repeat. This is Deutsch's algorithm.",
            uk: "Запитай розщепленим входом: натискай рядки по черзі. Потім натисни «інша скринька» і повтори. Це алгоритм Дойча." },
    start: [1, 0, 0, 0], lines: ["qc.x(1)", "qc.h(0)", "qc.h(1)", "box", "qc.h(0)"] },
  { title: { en: "A hidden mark", uk: "Прихована позначка" },
    body: { en: "Four cards, one is special. The box flips the sign of its bar. Open it, then run 100 shots. The bars show what only a simulator can see. Can the 100 shots find the card?",
            uk: "Чотири картки, одна особлива. Скринька перевертає знак її стовпчика. Запусти скриньку і зроби 100 запусків. Стовпчики показують те, що бачить лише симулятор. Чи знайдуть картку 100 запусків?" },
    start: [0.5, 0.5, 0.5, 0.5], lines: ["box"] },
  { title: { en: "Mirror at the average", uk: "Дзеркало на середньому" },
    body: { en: "“Mirror” flips every bar over the average height, then flips the sign of all of them. Press it after the box. This is Grover's search.",
            uk: "«Дзеркало» відбиває кожен стовпчик відносно середньої висоти, а потім змінює знак усіх. Натисни його після скриньки. Це пошук Гровера." },
    start: [0.5, 0.5, 0.5, 0.5], lines: ["box", "mirror"] },
];
// mirror = h(0), h(1), x(0), x(1), h(1), cx(0, 1), h(1), x(0), x(1), h(0), h(1); показати ці рядки за кнопкою.
// Кінцевий особливий стовпчик дивиться вниз (−1): знак перед усім станом не вимірюється.

const PRACTICE = [
  { id: "algo-not", from: "", kind: "choice", demos: [], correct: 1,
    options: [{ en: "Always 0", uk: "Завжди 0" }, { en: "Always 1", uk: "Завжди 1" },
              { en: "0 or 1, half each", uk: "0 або 1, порівну" }, { en: "The same as qubit 1", uk: "Те саме, що кубіт 1" }],
    ask: { en: "Deutsch's circuit, and the box is cx(0, 1), x(1). What does qubit 0 give?",
           uk: "Схема Дойча, у скриньці cx(0, 1), x(1). Що дасть кубіт 0?" },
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

const CHALLENGE = { id: "algo-oracle", from: "", kind: "write", qubits: 2, allowed: ["x", "h", "cx"], maxLines: 5,
  frame: { before: ["qc.h(0)", "qc.h(1)"], after: ["mirror"] },
  // Тести перевіряють саму скриньку, без frame.
  tests: [{ start: [0.5, 0.5, 0.5, 0.5], goal: [0.5, 0.5, -0.5, 0.5] },
          { start: [0.1, 0.3, 0.5, Math.sqrt(0.65)], goal: [0.1, 0.3, -0.5, Math.sqrt(0.65)] }],
  ask: { en: "Write the box that marks card 10. h(1), cx(0, 1), h(1) flips the sign of 11 only.",
         uk: "Напиши скриньку, що позначає картку 10. h(1), cx(0, 1), h(1) міняє знак лише в 11." },
  solution: { en: "x(0), h(1), cx(0, 1), h(1), x(0). Move 10 to 11, mark it, move it back.", uk: "x(0), h(1), cx(0, 1), h(1), x(0). Перенеси 10 в 11, познач і поверни." } };
```

**Прогноз у виклику:** «Your box runs twice in a row, then the mirror. What are the chances?» / «Твоя скринька спрацює двічі поспіль, потім дзеркало. Які ймовірності?» Варіанти: «10: 100%», «25% each / по 25%», «10: 0%, others 33% / 10: 0%, решта по 33%». Правильно «по 25%».

**Виклик без редактора** (`choice`, `correct: 1`), запитання «Which box marks card 10?» / «Яка скринька позначає картку 10?»:

1. `x(1), h(1), cx(0, 1), h(1), x(1)`
2. `x(0), h(1), cx(0, 1), h(1), x(0)`
3. `h(1), cx(0, 1), h(1)`
4. `x(0), x(1), h(1), cx(0, 1), h(1), x(0), x(1)`

**Показати математику:** з чотирма картками звичайному пошуку в найгіршому разі треба 3 перевірки, тут один виклик скриньки. Для великих N Гроверу потрібно близько √N викликів; дві картинки з чотирма стовпчиками цього не доводять. Дойчу досить одного виклику замість двох.

---

## Що різати першим, якщо бракує часу

1. Поля `why` і блоки «Показати математику».
2. Тему A: вона здебільшого повторює «Вимірювання». Лишити «згодом».
3. Гровера в темі E (2 кроки уроку, задача `algo-too-early`, виклик). Виклик тоді замінити задачею `algo-forgot`.
4. Виклики `write` у D та E: взяти версії `choice`.
5. Тему E повністю.
6. Тему B з редактором. Без неї гравець читає код, але не пише.

Останніми лишаються C і D. Стовпчики для них обовʼязкові: без картинки це текстовий тест.
