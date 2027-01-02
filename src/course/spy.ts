// Topic "Catch the spy".
// Tasks are adapted from Hughes, Isaacson, Perry, Sun, Turner, "Quantum Computing for the
// Quantum Curious" (Springer 2021), section 5.7, CC BY 4.0.
import { ONE, ZERO } from "../sim/qubit";
import { QUANTUM_CURIOUS, real, type LessonStep, type QuizTask, type Task, type Text, type Topic } from "./task";

const plus = real(Math.SQRT1_2, Math.SQRT1_2);
const minus = real(Math.SQRT1_2, -Math.SQRT1_2);
const same = (label: string): Text => ({ en: label, uk: label });

const LESSON: readonly LessonStep[] = [
  {
    title: { en: "A secret through the air", uk: "Секрет у повітрі" },
    body: {
      en: "Alice and Bob want a shared secret key. Alice sends random bits, one qubit for each. For a 0 she sends |0⟩, for a 1 she sends |1⟩. Choose what Alice sends, then play Bob: measure.",
      uk: "Алісі та Бобу потрібен спільний секретний ключ. Аліса надсилає випадкові біти, по кубіту на кожен. Для 0 вона надсилає |0⟩, для 1 надсилає |1⟩. Обери, що надсилає Аліса, а потім зіграй за Боба: виміряй.",
    },
    states: [{ label: "0 → |0⟩", state: ZERO }, { label: "1 → |1⟩", state: ONE }],
  },
  {
    title: { en: "A second way to write a bit", uk: "Другий спосіб записати біт" },
    body: {
      en: "Alice can also send |+⟩ for 0 and |−⟩ for 1. Press “Measure once” several times, with “Prepare again” in between: you get 0 or 1 at random, and her bit stays hidden. Now prepare again, press H and only then measure. H turns |+⟩ into |0⟩ and |−⟩ into |1⟩, so the bit can be read.",
      uk: "Аліса може також надсилати |+⟩ для 0 і |−⟩ для 1. Натисни «Виміряти раз», потім «Приготувати знову», і так кілька разів: щоразу навмання випадає 0 або 1, а біт Аліси лишається прихованим. А тепер приготуй знову, натисни H і лише потім виміряй. H перетворює |+⟩ на |0⟩, а |−⟩ на |1⟩, тож біт можна прочитати.",
    },
    states: [{ label: "0 → |+⟩", state: plus }, { label: "1 → |−⟩", state: minus }],
    gates: ["h"],
  },
  {
    title: { en: "Two questions", uk: "Два запитання" },
    body: {
      en: "Bob has two choices. Measuring directly asks “0 or 1?”. Pressing H first asks “+ or −?”. Each of these questions is called a basis. After H, the result 0 means + and 1 means −. If Bob uses the basis Alice used, his answer is certain. If he uses the other one, it is 50/50. Try all four states both ways, preparing again each time.",
      uk: "У Боба є два варіанти. Виміряти без H означає спитати «0 чи 1?». Натиснути спершу H означає спитати «+ чи −?». Кожне з цих запитань називають базисом. Після H результат 0 означає +, а 1 означає −. Якщо Боб бере той самий базис, що й Аліса, його відповідь певна. Якщо інший, то 50 на 50. Спробуй усі чотири стани обома способами, щоразу готуючи заново.",
    },
    states: [{ label: "|0⟩", state: ZERO }, { label: "|1⟩", state: ONE }, { label: "|+⟩", state: plus }, { label: "|−⟩", state: minus }],
    gates: ["h"],
  },
  {
    title: { en: "Eve listens", uk: "Єва підслуховує" },
    body: {
      en: "Eve grabs the qubit on the way. She does not know the basis, and no device can make an exact copy of a qubit in an unknown state. To learn something she has to act on this very qubit; the simplest way is to measure it and pass a qubit on. Alice sent 0 as |0⟩. Be Eve with the wrong question: press H, then “Measure once”, then H again. What travels on is |+⟩ or |−⟩. Now be Bob with the right question: press “Measure once”. Press “Prepare again” and repeat: sometimes you get 1, although Alice sent 0. That mismatch is how Eve gets caught.",
      uk: "Єва перехоплює кубіт дорогою. Базису вона не знає, а жоден пристрій не може точно скопіювати кубіт у невідомому стані. Щоб щось дізнатися, їй доводиться діяти саме на цей кубіт; найпростіше виміряти його й передати кубіт далі. Аліса надіслала 0 як |0⟩. Будь Євою з не тим запитанням: натисни H, потім «Виміряти раз», потім знову H. Далі летить |+⟩ або |−⟩. Тепер зіграй за Боба й постав правильне запитання: натисни «Виміряти раз». Натисни «Приготувати знову» й повтори: часом випадає 1, хоча Аліса надсилала 0. За цією розбіжністю Єву й ловлять.",
    },
    states: [{ label: "|0⟩", state: ZERO }],
    gates: ["h"],
    once: true,
  },
  {
    title: { en: "Tell the question, hide the answer", uk: "Назви запитання, сховай відповідь" },
    body: {
      en: "Alice picks a random bit and basis for each qubit, Bob picks a random basis. Then they tell each other the bases over an open line, but not the bits. Where the bases differ, they drop the bit. About half remain, and with no one listening these bits are equal: that is their shared key. Below you can see both notebooks.",
      uk: "Для кожного кубіта Аліса обирає випадковий біт і базис, а Боб — випадковий базис. Потім вони відкрито повідомляють одне одному базиси, але не біти. Де базиси різні, біт відкидають. Лишається приблизно половина, і якщо ніхто не підслуховував, ці біти однакові: це їхній спільний ключ. Нижче видно обидва нотатники.",
    },
    states: [],
    strip: "compare",
  },
  {
    title: { en: "Pay to check", uk: "Перевірка коштує бітів" },
    body: {
      en: "To check the line, Alice and Bob read some kept bits aloud and then throw them away, because everyone has heard them. In this game the line has no noise, so one mismatch means someone interfered. No mismatch does not prove the line is clean. On this strip Eve is listening: compare the bases, then tap kept bits to check them. If all of them match, she slipped past this time: press “New qubits”. This method is called BB84, after Bennett and Brassard, 1984.",
      uk: "Щоб перевірити лінію, Аліса й Боб зачитують уголос кілька залишених бітів і потім викидають їх, бо їх почули всі. У цій грі на лінії немає шуму, тому одна розбіжність означає, що хтось втрутився. Відсутність розбіжностей не доводить, що лінія чиста. На цій стрічці Єва підслуховує: порівняй базиси, а потім натискай на залишені біти, щоб їх перевірити. Якщо всі збігаються, цього разу вона проскочила: натисни «Нові кубіти». Цей спосіб називають BB84, за іменами Беннета та Брассара, 1984 рік.",
    },
    states: [],
    strip: "check",
  },
];

const from = (question: number) => `5.7 Check Your Understanding, question ${question}`;
const choice = (id: string, question: number, ask: Text, options: readonly Text[], correct: number, solution: Text): QuizTask =>
  ({ id, from: from(question), kind: "choice", ask, options, correct, solution, demos: [] });

const PRACTICE: readonly QuizTask[] = [
  choice("key-length", 1,
    {
      en: "Alice and Bob use BB84 with 1,000,000 qubits and do not check for a spy. About how long is their key?",
      uk: "Аліса і Боб виконують BB84 з 1 000 000 кубітів і не перевіряють, чи є шпигун. Приблизно якої довжини їхній ключ?",
    },
    [
      { en: "1,000,000 bits", uk: "1 000 000 бітів" }, { en: "About 750,000 bits", uk: "Приблизно 750 000 бітів" },
      { en: "About 500,000 bits", uk: "Приблизно 500 000 бітів" }, { en: "About 250,000 bits", uk: "Приблизно 250 000 бітів" },
    ], 2,
    {
      en: "Each basis is picked at random, so the two match half of the time: about 500,000 bits remain.",
      uk: "Обидва базиси випадкові, тож вони збігаються в половині випадків: лишається приблизно 500 000 бітів.",
    }),
  choice("guess-bit", 2,
    {
      en: "Alice and Bob announce their bases but nothing about the bits. Eve did not touch the qubits. What is her chance to guess one key bit?",
      uk: "Аліса і Боб оголосили базиси, але нічого про біти. Єва не чіпала кубіти. Яка ймовірність, що вона вгадає один біт ключа?",
    },
    [same("100%"), same("50%"), same("25%"), same("0%")], 1,
    {
      en: "A basis names the question, not the answer. 0 and 1 are equally likely, so she can only toss a coin: 50%.",
      uk: "Базис каже, яким було запитання, а не якою відповідь. 0 і 1 однаково ймовірні, тож їй лишається підкинути монетку: 50%.",
    }),
  choice("guess-key", 3,
    {
      en: "The key has 20 bits, and Eve knows nothing about them. What is her chance to guess the whole key?",
      uk: "У ключі 20 бітів, і Єва нічого про них не знає. Яка ймовірність, що вона вгадає весь ключ?",
    },
    [same("1/2"), same("1/20"), same("1/40"), same("(1/2)^20")], 3,
    {
      en: "Every bit is a separate coin toss: 1/2 twenty times over, (1/2)^20. That is 1 in 1,048,576.",
      uk: "Кожен біт — це окреме підкидання монетки: двадцять разів по 1/2, тобто (1/2)^20. Це 1 шанс із 1 048 576.",
    }),
  choice("no-error", 5,
    {
      en: "Eve intercepts every qubit, measures it in a random basis and passes it on. What share of the kept bits still matches?",
      uk: "Єва перехоплює кожен кубіт, вимірює його у випадковому базисі й передає далі. Яка частка залишених бітів усе одно збігається?",
    },
    [same("75%"), same("50%"), same("25%"), same("100%")], 0,
    {
      en: "Half of the time Eve picks Alice's basis and changes nothing. In the other half Bob still gets the right bit half of the time. 1/2 + 1/2 × 1/2 = 3/4.",
      uk: "У половині випадків Єва вгадує базис Аліси й нічого не змінює. В іншій половині Боб усе одно отримує правильний біт у половині випадків. 1/2 + 1/2 × 1/2 = 3/4.",
    }),
  choice("unnoticed", 6,
    {
      en: "Eve intercepts every qubit, measures it in a random basis and passes it on. Alice and Bob compare 20 kept bits. What is the chance that all 20 match, so she goes unnoticed?",
      uk: "Єва перехоплює кожен кубіт, вимірює його у випадковому базисі й передає далі. Аліса і Боб порівнюють 20 залишених бітів. Яка ймовірність, що всі 20 збіжаться і її не помітять?",
    },
    [
      same("75%"), { en: "About 5%", uk: "Приблизно 5%" }, { en: "About 0.3%", uk: "Приблизно 0,3%" }, same("0%"),
    ], 2,
    {
      en: "Each compared bit matches with chance 3/4. For all 20: (3/4)^20, about 0.3%.",
      uk: "Кожен порівняний біт збігається з імовірністю 3/4. Для всіх 20: (3/4)^20, приблизно 0,3%.",
    }),
  choice("clone", 7,
    {
      en: "Suppose Eve found a way to copy unknown qubits after all. How could she learn the whole key and leave no trace?",
      uk: "Припустімо, Єва все-таки навчилася копіювати невідомі кубіти. Як їй дізнатися весь ключ і не лишити слідів?",
    },
    [
      { en: "Measure each qubit in a random basis first, then copy what is left and pass it on", uk: "Спершу виміряти кожен кубіт у випадковому базисі, а потім скопіювати те, що лишилося, і передати далі" },
      { en: "Pass the originals on, keep the copies, measure them after the bases are announced", uk: "Передати оригінали, лишити копії собі й виміряти їх після оголошення базисів" },
      { en: "Make one copy, measure it at once in a random basis, and pass the original on", uk: "Зробити одну копію, одразу виміряти її у випадковому базисі й передати оригінал далі" },
      { en: "Just listen to the announced bases", uk: "Просто слухати оголошені базиси" },
    ], 1,
    {
      en: "Bob gets untouched qubits, so nothing is out of place. Eve waits for the announcement and asks each copy the right question. In reality unknown qubits cannot be copied exactly.",
      uk: "Боб отримує неторкані кубіти, тож нічого не видає Єву. Вона чекає на оголошення і ставить кожній копії правильне запитання. Насправді точно скопіювати невідомі кубіти не можна.",
    }),
];

const CHALLENGE: Task = {
  id: "three-nights", from: "5.3 BB84 Quantum Key Distribution and 5.4 Detecting an Eavesdropper", kind: "spy-game",
  ask: {
    en: "You guard the line from Alice to Bob. Each night she sends 48 qubits, and some nights Eve measures every one on the way. Compare bases, then tap kept bits to check them; a checked bit leaves the key. To cry spy you need one mismatch. To call the line clean, check until a spy would slip past less than 5% of the time, and keep at least 8 key bits. The line has no noise. Win three nights in a row.",
    uk: "Ти охороняєш лінію від Аліси до Боба. Щоночі вона надсилає 48 кубітів, і деякими ночами Єва дорогою вимірює кожен із них. Порівняй базиси, а потім натискай на залишені біти, щоб їх перевірити; перевірений біт вибуває з ключа. Щоб підняти тривогу, потрібна одна розбіжність. Щоб назвати лінію чистою, перевіряй біти, доки шанс шпигуна проскочити не стане меншим за 5%, і залиш щонайменше 8 бітів ключа. На лінії немає шуму. Виграй три ночі поспіль.",
  },
  solution: {
    en: "On one checked bit, Eve asks the wrong question with chance 1/2, and then Bob gets the wrong bit with chance 1/2: 1/2 × 1/2 = 1/4. So a checked bit looks fine with chance 3/4, and n checked bits all look fine with chance (3/4)^n. These numbers are for a spy who measures every qubit; one who measures only some is harder to notice. Real lines have noise, so a single mismatch proves nothing there. The open talk about bases and bits must be authenticated, or Eve could pose as Bob to Alice and as Alice to Bob.",
    uk: "На одному перевіреному біті Єва ставить не те запитання з імовірністю 1/2, і тоді Боб отримує хибний біт з імовірністю 1/2: 1/2 × 1/2 = 1/4. Тож перевірений біт виглядає нормально з імовірністю 3/4, а n перевірених бітів усі виглядають нормально з імовірністю (3/4)^n. Ці числа для шпигуна, який вимірює кожен кубіт; того, хто вимірює лише частину, помітити важче. У справжніх лініях є шум, тому там одна розбіжність нічого не доводить. Учасники відкритої розмови мають переконатися, хто їм відповідає, інакше Єва могла б видати себе за Боба перед Алісою і за Алісу перед Бобом.",
  },
};

export const SPY: Topic = {
  id: "spy", title: "topicSpy", about: "aboutSpy", story: "storySpy", source: QUANTUM_CURIOUS,
  lesson: LESSON, practice: PRACTICE, challenge: CHALLENGE,
};
