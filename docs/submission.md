# Submission drafts

Requirements: [hackathon.md](hackathon.md). Everything in [brackets] is for the team to fill in. Say only what you have seen yourselves.

## Devpost text

**Name:** [not decided]
**Division:** [College+?] · **Country:** [ ]

**Problem.** You can learn that Z flips a sign and still not see what that does to a qubit. We think beginners get stuck here; this is our hypothesis, not a proven fact. Small studies, mostly of US students, report trouble with qubit states, phase and measurement, but we found none that tested our audience or our app.

**Who it is for.** First and second year students and curious beginners, in English or Ukrainian.

**What we built.** A website that opens on seven puzzles: read a few lines of Qiskit, say where the arrow on the Bloch sphere ends, then watch it fly. Behind them, each topic has a short lesson you can play with, textbook tasks and one challenge. In Measurement, Gates and Sphere and phase you answer the tasks first, then use the 3D Bloch sphere to check: step through a circuit, compare choices or run 100 shots. Single-qubit lesson steps without a mid-way measurement show Qiskit code for their state and gates, and numeric tasks show the full experiment once answered. A link challenges a friend with the answer hidden, and "Stuck?" lists places to ask people.

**What works now.** Nine topics: The qubit; Measurement; Gates; Sphere and phase, with a game where you program a qubit's flight; Catch the spy, with a game about the BB84 key exchange; Write your own circuit, where you type Qiskit gate lines; Two qubits; Entanglement; and First algorithms (toy versions of Deutsch and Grover). There is also a free lab for one qubit. No accounts and no server.

**Built with.** TypeScript, Preact, Three.js, Vite, Vitest. Tasks adapted from QWorld Bronze-Qiskit and Silver and from Hughes et al., Quantum Computing for the Quantum Curious (all CC BY 4.0).

**How we checked it.** Numeric answers are computed by our simulator; multiple-choice keys are written by hand and checked in tests by going through the cases. In Measurement and Gates, where the textbook prints a result, ours matches. The Qiskit programs for the numeric tasks were run in Qiskit 2.6.3 and gave the expected frequencies (not yet repeated for the three new tasks of Sphere and phase). [Number of people who tried it, what happened, and one thing you changed because of it.]

**What we learned.** [In your own words.]

**Prior work.** [Say "none" if so.] The practice tasks are adapted from open course materials (QWorld Bronze-Qiskit and Silver, and one textbook); everything else was built by the team with AI help during the event. [Confirm.]

**AI use.** We used Claude Code (Anthropic). It wrote most of the research notes, design documents, code, tests and lesson texts, and ran automated checks with several AI agents. The team chose the problem and the direction, asked for changes, and [say what you reviewed and changed yourselves].

**Team.** [names and roles]

## Video script (about 2.5 minutes)

The rules require stating the division first. Record the published site in a fresh private window, so no task is already solved. Reload before a retake of the Autopilot part, or it may ask about another start.

| Time | Show | Say |
|---|---|---|
| 0:00 | Start screen: answer puzzles 1 (H H) and 2 (H Z H), watch both flights | "[Division]. Two quantum programs. One has an extra gate, Z, which on its own changes no odds. Without it you always get 0. With it, always 1. Can you picture why?" |
| 0:20 | Topic list | "We are [team]. Students learn these gates on paper, and we think many cannot see them. We built a place to practise seeing them." |
| 0:35 | Puzzle 6 (H S S S H), sphere hidden: pick \|+i⟩, "Check", watch it appear and fly. Record puzzles 3 to 5 too, and cut them out | "Later the sphere is gone. You read five lines, picture the arrow yourself, then check." |
| 0:55 | Gates, practice task 3: type 500, "Check"; switch on "Show on the sphere"; "Do the next step" four times; type 1000, "Check"; then open "The same in Qiskit" | "First you answer. Then you follow each step and see where the arrow really ends, and the same experiment in Qiskit." |
| 1:35 | Sphere and phase, "Challenge", flight 1: "H", predict \|+⟩, "Launch" (it misses); "Clear", "S", "H", predict \|−i⟩, "Launch" (it lands) | "Now you fly. Build the program, predict where it would take a different start, then launch. This one misses. With S in front it lands." |
| 1:55 | Switch to Ukrainian | "And it all works in Ukrainian." |
| 2:05 | [A diagram or the code, shown by a team member] | "How it works: our own one- and two-qubit simulator computes the numeric answers, Three.js draws the sphere for one qubit, there is no server. [What we learned.]" |
| 2:25 | The two flights again (reuse the 0:00 footage) | "The code and lesson texts were mostly written with AI, and our README says so. Predict first, then look." |

Before recording: [each team member can explain their part of the code].

## Before submitting

- [ ] Public GitHub repository; decide about the personal email addresses already in the commit history
- [ ] Keep committing as you work: judges read the commit history
- [ ] Watch the event Discord for final submission details; submit on Devpost before the deadline
- [ ] Workshop attendance form, if any workshop counts (+3)
- [ ] Site published, link in the README
- [ ] Video uploaded, link in the README
- [ ] Ukrainian texts read by a team member
- [ ] Stack Exchange age rule checked by hand
- [ ] Three people tried it
- [ ] Devpost page and Discord
