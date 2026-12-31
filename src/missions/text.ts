// Mission texts. Keys: <step>.ask, <step>.i / .p / .m (three depths), <step>.fb.<mistake>.
const en = {
  "height.title": "How high is the arrow?",
  "height.story": "First day at the lab. Before you may send secret messages, learn to read the arrow.",
  "gates.title": "Turn it in your head",
  "gates.story": "Messages are written with gates. Picture each turn before the machine makes it.",
  "phase.title": "The hidden difference",
  "phase.story": "Two messages look identical to a simple detector. Someone who knows phase can still tell them apart.",

  "height.ask": "The arrow is tilted {theta}° from |0⟩. You prepare it 100 times and measure each one. How many give 0?",
  "height.i": "The higher the tip of the arrow, the more often you get 0. One shot alone cannot show you where the arrow was.",
  "height.p": "The share of zeros follows the height of the arrow's tip, not the angle. After a measurement the qubit is left in |0⟩ or |1⟩.",
  "height.m": "|ψ⟩ = cos(θ/2)|0⟩ + e^{iφ} sin(θ/2)|1⟩, so P(0) = cos²(θ/2) = (1 + cos θ)/2 for every φ.",
  "height.fb.linear": "You split the angle evenly. Look at the height of the tip instead of the angle.",
  "height.fb.amplitude": "That is the amplitude. Square it to get a probability.",
  "height.fb.no-half": "The formula uses half the angle: cos²(θ/2), not cos²θ. Check: at 90° it must be half.",
  "height.fb.half": "Half and half happens on the equator. Is this arrow on it?",
  "height.fb.certain": "0 is guaranteed only when the arrow points straight up.",
  "height.fb.other": "Look how high the tip is, between the bottom (0 zeros) and the top (100 zeros).",

  "tilt.ask": "Now the reverse. Tilt the arrow so that about {zeros} shots out of 100 give 0.",
  "tilt.i": "The share of zeros is how far up the tip is: a quarter of the way up gives a quarter of zeros, three quarters up gives three quarters.",
  "tilt.p": "Probability is linear in the height z of the tip: P(0) = (1 + z)/2.",
  "tilt.m": "P(0) = (1 + cos θ)/2, so cos θ = 2·P(0) − 1.",
  "tilt.fb.other": "Check the height of the tip, not the size of the angle.",

  "x.ask": "Gate X turns the whole sphere half a turn around the highlighted rod. Where will the arrow end up?",
  "x.i": "X is half a turn. Do it twice and the arrow is back where it started.",
  "x.p": "X is a 180° rotation about the x axis. It swaps |0⟩ and |1⟩, but it does not send every state to the opposite point.",
  "x.m": "X = [[0,1],[1,0]]: it swaps the two amplitudes. X·X = I.",

  "h.ask": "Gate H turns half a turn around a diagonal rod. Where will the arrow end up?",
  "h.i": "H swaps “up or down” with “front or back”.",
  "h.p": "H is a 180° rotation about the diagonal between the x and z axes. |0⟩ becomes |+⟩ and back again.",
  "h.m": "H = (1/√2)[[1,1],[1,−1]]. H|0⟩ = |+⟩, H|1⟩ = |−⟩, H|−⟩ = |1⟩. H·H = I.",

  "x-side.ask": "Same gate X, but the arrow now leans sideways. Where will it end up?",
  "x-side.i": "A turn is not a mirror: the height changes and so does the side.",
  "x-side.p": "A half turn about x keeps the x part of the arrow and reverses both y and z.",
  "x-side.m": "Bloch vector under X: (x, y, z) → (x, −y, −z).",

  "point.fb.unmoved": "That is where it started. Only a state lying on the rod stays put.",
  "point.fb.opposite": "Not the opposite point: whatever leans along the rod stays on the same side.",
  "point.fb.mirror": "That is a mirror image. A gate rotates: both the height and the side can change.",
  "point.fb.other": "Follow the trail around the rod, then try a new start.",
  "turn.fb.opposite": "That is half a turn. Turn around the rod by this gate's angle.",

  "turn.ask": "This gate turns only the hand of the |1⟩ dial, by {angle}°. The sizes stay the same. Where will the arrow end up?",
  "turn.i": "A phase between the two parts swings the arrow around the vertical axis. Its height does not change.",
  "turn.p": "This is relative phase: a rotation about the z axis. P(0) cannot change.",
  "turn.m": "(|0⟩ + e^{iφ}|1⟩)/√2 has its arrow on the equator at angle φ from |+⟩.",

  "blind-spot.ask": "Prepare this state 100 times and measure each one straight away. How many give 0?",
  "blind-spot.i": "Straight measurement only sees height. It is blind to where the arrow points around the equator.",
  "blind-spot.p": "A direct measurement gives the same odds for every phase.",
  "blind-spot.m": "P(0) = cos²(θ/2): there is no φ in it.",
  "blind-spot.fb.other": "Look at the height of the tip. The phase does not change it.",

  "reveal.ask": "Prepare this state 100 times. Each time apply H first, then measure. How many give 0?",
  "reveal.i": "H turns “front or back” into “up or down”, where the detector sees it. A purely sideways arrow stays on the equator.",
  "reveal.p": "Relative phase is physical: it can change the odds after H. One test still does not show everything: |+i⟩ and |−i⟩ stay half and half.",
  "reveal.m": "After H: P(0) = |1 + e^{iφ}|²/4 = cos²(φ/2).",
  "reveal.fb.other": "Watch where H carries the arrow, then read its height.",

  "same.ask": "|+⟩ and |−⟩ both give, on average, half zeros and half ones when measured straight away. Are they the same state?",
  "same.i": "Same percentages in one test do not mean the same state.",
  "same.p": "They are opposite points on the sphere. H followed by a measurement tells them apart every single time.",
  "same.m": "⟨+|−⟩ = 0: the two states are orthogonal. H|+⟩ = |0⟩, H|−⟩ = |1⟩.",
  "same.fb.other": "Think what H does to each of them before the detector.",
};

export type TextKey = keyof typeof en;

const uk: Record<TextKey, string> = {
  "height.title": "Як високо стрілка?",
  "height.story": "Перший день у лабораторії. Перш ніж надсилати секретні повідомлення, навчися читати стрілку.",
  "gates.title": "Поверни в уяві",
  "gates.story": "Повідомлення записують вентилями. Уяви кожен поворот раніше, ніж його зробить машина.",
  "phase.title": "Прихована різниця",
  "phase.story": "Для простого детектора два повідомлення однакові. Той, хто знає про фазу, усе ж їх розрізнить.",

  "height.ask": "Стрілка відхилена від |0⟩ на {theta}°. Ти готуєш її 100 разів і щоразу вимірюєш. Скільки разів випаде 0?",
  "height.i": "Чим вище кінець стрілки, тим частіше випадає 0. Один запуск не покаже, де була стрілка.",
  "height.p": "Частка нулів залежить від висоти кінця стрілки, а не від кута. Після вимірювання кубіт лишається в |0⟩ або |1⟩.",
  "height.m": "|ψ⟩ = cos(θ/2)|0⟩ + e^{iφ} sin(θ/2)|1⟩, тому P(0) = cos²(θ/2) = (1 + cos θ)/2 за будь-якого φ.",
  "height.fb.linear": "Так виходить, якщо ділити кут порівну. Дивись не на кут, а на висоту кінця стрілки.",
  "height.fb.amplitude": "Це амплітуда. Щоб отримати ймовірність, піднеси її до квадрата.",
  "height.fb.no-half": "У формулі половина кута: cos²(θ/2), а не cos²θ. Перевір: на 90° має бути половина.",
  "height.fb.half": "Порівну буває лише на екваторі. Чи ця стрілка там?",
  "height.fb.certain": "Напевно 0 випадає лише тоді, коли стрілка дивиться точно вгору.",
  "height.fb.other": "Подивись, на якій висоті кінець стрілки: унизу 0 нулів зі 100, угорі 100.",

  "tilt.ask": "Тепер навпаки. Нахили стрілку так, щоб приблизно {zeros} запусків зі 100 давали 0.",
  "tilt.i": "Частка нулів показує, як високо кінець стрілки: на чверті висоти від низу чверть нулів, на трьох чвертях три чверті.",
  "tilt.p": "Ймовірність лінійно залежить від висоти z кінця стрілки: P(0) = (1 + z)/2.",
  "tilt.m": "P(0) = (1 + cos θ)/2, тому cos θ = 2·P(0) − 1.",
  "tilt.fb.other": "Перевір висоту кінця стрілки, а не величину кута.",

  "x.ask": "Вентиль X обертає всю сферу на пів оберту навколо підсвіченого стрижня. Де опиниться стрілка?",
  "x.i": "X це пів оберту. Зроби його двічі, і стрілка повернеться на місце.",
  "x.p": "X це поворот на 180° навколо осі x. Він міняє |0⟩ та |1⟩, але не кожен стан переводить у протилежну точку.",
  "x.m": "X = [[0,1],[1,0]]: міняє амплітуди місцями. X·X = I.",

  "h.ask": "Вентиль H обертає на пів оберту навколо діагонального стрижня. Де опиниться стрілка?",
  "h.i": "H міняє «вгору чи вниз» на «вперед чи назад».",
  "h.p": "H це поворот на 180° навколо діагоналі між осями x та z. |0⟩ стає |+⟩ і навпаки.",
  "h.m": "H = (1/√2)[[1,1],[1,−1]]. H|0⟩ = |+⟩, H|1⟩ = |−⟩, H|−⟩ = |1⟩. H·H = I.",

  "x-side.ask": "Той самий вентиль X, але стрілка тепер нахилена вбік. Де вона опиниться?",
  "x-side.i": "Поворот це не дзеркало: змінюється і висота, і бік.",
  "x-side.p": "Пів оберту навколо x зберігає x-складову стрілки й змінює знаки y та z.",
  "x-side.m": "Вектор Блоха під дією X: (x, y, z) → (x, −y, −z).",

  "point.fb.unmoved": "Це початкове положення. На місці лишається тільки стан, що лежить на стрижні.",
  "point.fb.opposite": "Це не протилежна точка: складова стрілки вздовж стрижня зберігається разом зі знаком.",
  "point.fb.mirror": "Це дзеркальне відображення. Вентиль повертає: можуть змінитися і висота, і бік.",
  "point.fb.other": "Простеж за слідом навколо стрижня й спробуй новий старт.",
  "turn.fb.opposite": "Це пів оберту. Поверни навколо стрижня саме на кут цього вентиля.",

  "turn.ask": "Цей вентиль обертає лише стрілку циферблата |1⟩ на {angle}°. Розміри кругів не змінюються. Де опиниться стрілка на сфері?",
  "turn.i": "Фаза між частинами обертає стрілку навколо вертикальної осі. Висота не змінюється.",
  "turn.p": "Це відносна фаза: поворот навколо осі z. P(0) змінитися не може.",
  "turn.m": "У (|0⟩ + e^{iφ}|1⟩)/√2 стрілка лежить на екваторі під кутом φ від |+⟩.",

  "blind-spot.ask": "Приготуй цей стан 100 разів і щоразу одразу вимірюй. Скільки разів випаде 0?",
  "blind-spot.i": "Пряме вимірювання бачить лише висоту. Куди стрілка дивиться вздовж екватора, воно не бачить.",
  "blind-spot.p": "За прямого вимірювання кожна фаза дає однакові шанси.",
  "blind-spot.m": "P(0) = cos²(θ/2): φ тут немає.",
  "blind-spot.fb.other": "Подивись на висоту кінця стрілки. Фаза її не змінює.",

  "reveal.ask": "Приготуй цей стан 100 разів. Щоразу спершу застосуй H, а потім виміряй. Скільки разів випаде 0?",
  "reveal.i": "H перетворює «спереду чи ззаду» на «вгорі чи внизу», і детектор це бачить. А стрілка, що дивиться точно вбік, лишається на екваторі.",
  "reveal.p": "Відносна фаза фізична: вона може змінити шанси після H. Але один дослід показує не все: |+i⟩ і |−i⟩ і далі дають порівну.",
  "reveal.m": "Після H: P(0) = |1 + e^{iφ}|²/4 = cos²(φ/2).",
  "reveal.fb.other": "Простеж, куди H переносить стрілку, і прочитай її висоту.",

  "same.ask": "|+⟩ та |−⟩ при прямому вимірюванні дають у середньому половину нулів і половину одиниць. Це той самий стан?",
  "same.i": "Однакові відсотки в одному досліді не означають однаковий стан.",
  "same.p": "Це протилежні точки сфери. Якщо застосувати H і виміряти, ці два стани розрізняються щоразу.",
  "same.m": "⟨+|−⟩ = 0: стани ортогональні. H|+⟩ = |0⟩, H|−⟩ = |1⟩.",
  "same.fb.other": "Подумай, що H зробить із кожним із них перед детектором.",
};

export const texts = { en, uk };
