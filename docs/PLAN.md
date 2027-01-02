# Plan

Read this first in every session. Update "Status" and the checkboxes when something changes. No dates: we work when we have time.

## Status
- **Phase:** stage 1, new shape (team decision): topic list, and each topic is lesson, textbook tasks, challenge. The sphere is optional in tasks. The "The qubit", "Measurement", "Gates", "Sphere and phase", "Catch the spy", "Write your own circuit", "Two qubits", "Entanglement" and "First algorithms" topics exist (`src/course/`), in that order; the earlier three missions were removed (last present in commit `1f62fd3`).
- **Next:** the team tries the topics and sends changes. The Ukrainian texts of "The qubit", "Sphere and phase", "Catch the spy", "Write your own circuit" and the three two-qubit topics need a read. Those five newest topics still need `quantum-verifier` and `slop-checker` on the text as shown, and a try on a real phone. The two-qubit topics were built from [levels/02](levels/02-next-topics.md); left out: its "show the math" blocks and the no-editor variants of the two challenges.
- **Deploy:** published 2027-01-02. Main site: https://cosmo-quant-production.up.railway.app (Railway, builds `main`; usage-based, so check the remaining credit before judging). Second copy: https://astrashenokp.github.io/cosmo-quant/. Pages from `main` only; Dependabot alerts, CodeQL, secret scanning and private vulnerability reporting are on, no open alerts. Still open from SECURITY.md section 9: two-factor for both members, and accepting the shared `github.io` origin. `.github/workflows/deploy.yml` runs by hand only; owner steps are in the README. Lint and end-to-end tests (ARCHITECTURE.md, section 11) do not exist yet.

## Seven days, two people
Our own target, earlier than the [official deadline](hackathon.md). A is code, B is content and presentation.

| Day | A | B |
|---|---|---|
| 1 | publish the site | read the new style and the Ukrainian texts |
| 2 | fix Autopilot and clickable-until-green questions | fix the four physics sentences |
| 3–4 | puzzle screen | puzzle texts in EN and UK, `quantum-verifier` |
| 5 | fix what testers hit; then **no new features** | three students try it |
| 6 | README, screenshot, architecture note | record the video |
| 7 | buffer | Devpost |

If day 4 ends without a working puzzle screen, ship only puzzles 1 and 2.

What learners say is hard: [research/09](research/09-learner-feedback.md). It supports "no installation" and "predict what the code does". It does not show that a sphere helps.

**Design:** Apple-like dark style applied in `src/ui/style.css` (system font, no Apple assets, no new library).

**Books:** in `docs/originals/` (not in git); `python docs/download.py` fetches them. Compared: textbook sections 5.7 and 6.8 and the QWorld tasks we name; no wrong answer found. The whole books were not read. The textbook chapter summary before 5.7 says BB84 shares a key "in a secure channel"; do not repeat that, the point of BB84 is that the quantum channel need not be trusted.

## Next step of the idea: "Can you picture it?" (approved and built; not yet tried by a person outside the team)
From a debate between AI agents (critic, level designer, engineer, researcher, physics checker). Nobody outside the team has tried it.

**The change.** The app opens on a puzzle, not on a list of topics. The topics stay as they are, one click away. A shared `#task=` link skips the puzzles.

**One puzzle:** you see a few lines of Qiskit → you pick where the arrow ends → the sphere flies it → your first try is recorded, and you can go on even if you are wrong.

| # | Gates from \|0⟩ | Answer | Idea it should break |
|---|---|---|---|
| 1, 2 (one screen) | H H and H Z H | \|0⟩, \|1⟩ | superposition is a coin flip; same odds mean nothing happened |
| 3 | H X H | \|0⟩ | X always flips the result (assumption) |
| 4 | H, measure, H | \|+⟩ 50%, \|−⟩ 50% (pick both) | measuring changes nothing |
| 5 | H S H | \|−i⟩ | a middle gate either cancels or flips (assumption) |
| 6, sphere hidden | H S S S H | \|+i⟩ | the direction of a turn does not matter (assumption) |
| 7, sphere hidden, last | H S H S | \|+⟩ | none claimed: can you do it in your head |

Only puzzles 1, 2 and 4 are close to difficulties found in studies ([research/02](research/02-difficulties.md)), and the match is weak.

**How the debate went**
| Question | Result |
|---|---|
| Type your own Qiskit (engineer) or puzzles (level designer)? | Puzzles. An empty editor gives a beginner no goal. Typing is a stretch goal |
| Eight puzzles, with Ry angles and extra "retry" circuits? | Cut to seven. Too steep, and Ry clashes with the angles in "Gates" |
| Delete the topics? | No. They are built and they count for functionality |
| Is predicting enough to be different? | No. What should make us different: you read code and picture the result, at the end with no sphere. We have not checked that no one else does this |

**Order**
1. [x] Publish the current app.
2. [x] Fix the Autopilot prediction (below).
3. [x] Puzzle screen, all seven (`course/puzzles.ts`, `ui/Puzzles.tsx`), checked by `quantum-verifier`.
4. [ ] Three students try it without help. Write down first answers, the last puzzle, where they stop.
5. [ ] Fix only what they hit.
6. [ ] README, screenshot, AI disclosure, Ukrainian read.
7. [ ] Video and Devpost. Leave the last two days before the [deadline](hackathon.md) for this.

**Write your own.** Built as its own topic, not after the last puzzle: one qubit, gate lines only (no measure), strict parser (`course/parse.ts`), no `eval`.

**Dropped for now:** the other drafted missions, more textbook tasks, circuit editor, community features. The "Qubit" topic, typing your own code and two qubits are no longer dropped: they are built.

**Effort** (agent estimate, not measured): puzzles 3–4 person-days, typing: about 150 more lines of code. Build them apart from `TaskCard`, in new `course/puzzles.ts` and `ui/Puzzles.tsx`.

**We are wrong if** testers skip the puzzles or cannot solve the last one. If they already write Qiskit and ask to try their own lines, move typing up.

### Found in review, to fix
- [x] **Autopilot prediction tests nothing:** every program that lands ends on \|0⟩, so \|0⟩ is always the right guess (`autopilot.ts`). Fix: after building, ask where the same program takes another, randomly drawn start; keep the same start until the program changes. Update the EN and UA text.
- [x] `phase.ts` lesson: say that the textbook angle is half of our θ, and that for complex amplitudes the chance is \|a\|², not a².
- [x] `spy.ts`: say unknown qubits cannot be copied **exactly**.
- [x] `strings.ts`: "only the difference between the two hands" → "only the difference between the two phases can affect results".
- [ ] `spy.ts`: split the two long instruction paragraphs into numbered steps.
- [ ] `docs/ARCHITECTURE.md` still says no code exists and describes parts we did not build.
- [ ] `qubit-quest-docs.zip` is tracked in git; decide before the repository is public.
- [x] No tests or build run on push (`ci.yml`).
- [x] Puzzle 4's different question gave away that it has two ends; all puzzles now ask the same and allow several picks.
- [ ] From a headless-browser playthrough (no real phone):
  - ~~choice questions can be solved by clicking until green~~ a wrong pick is no longer counted until reload;
  - Back leaves the app, and reload returns to the topic list;
  - ~~after "Solution" and a reload, a correct answer is still not counted~~ fixed;
  - on a phone, the first lesson's controls are below the fold;
  - the spy game is a wall of rules, and pressing "Check 6 at random" twice passes the threshold.

### Checked facts about the hackathon and evidence
- Ties are broken by impact and theme fit, then functionality, then technical implementation ([judging](https://www.cosmohacks.com/judging.html)).
- When students guessed the result before a physics demo, 30% explained it fully correctly; with no demo 22%, with watching only 24% ([Crouch et al., 2006 talk](https://materials.physics.swarthmore.edu/wp-content/uploads/2012/07/BCCEAug06final.pdf)). Small gain, not quantum, not peer reviewed.
- In a small Qiskit course (15 students, no control group), concepts did not translate directly into code, mostly for multi-qubit and reversible logic ([report](https://arxiv.org/pdf/2511.02844)). It does not show that our one-qubit problem exists.

## For judges: the repository (reviewed, not yet done)
Reader: a hackathon judge with a few minutes who may ask about the code. Goal: sees the app working in under a minute.

- [x] Publish on GitHub Pages; live link under the first paragraph
- [ ] "Try it" link that opens the sphere ready for H H against H Z H
- [x] One screenshot under the first paragraph
- [x] "How it works": the `src/` folders and one answer traced from click to result
- [ ] README order: idea, link, picture, try this, five features, how it works, run it; publish steps move to `docs/`
- [ ] Run it: `git clone` line, `node -v` check, use the live link if Node is old
- [ ] Team, video and known limits (two qubits at most; not yet tried with learners), with placeholders
- [x] Workflow that runs tests and build on every push (pinned actions, read-only)

Decided against for now: a GIF, enforcing the Node version, an outside second opinion.

## Mission
Help people picture quantum programming in their heads, and make it interesting and beautiful enough that they stay.

**For:** 1st and 2nd year students and curious beginners.
**Pain (our hypothesis):** "I can't picture what my quantum code does." Small studies, mostly of US students in their second year or above, show difficulties with qubit states, phase and measurement ([research/02](research/02-difficulties.md)). None tests our audience, code, or whether visualisation fixes it.
**Possible second pain, not shown:** "I'm stuck and alone." Only anecdotes support loneliness. Communities exist, mostly in English; we found no data on Ukrainian students ([research/06](research/06-pain.md)). The MVP only points to them.

## Principles
1. Teach first; then tasks, where the player answers before seeing.
2. The player should end up able to imagine it without the screen (blind mode).
3. Every explanation: intuition, precise, math. Simple is fine, wrong is not.
4. Lead people to real people; do not build an empty forum.
5. Free tools and services only.
6. Security from the first line.

## Stages
Each stage ends with something that works.

### 1. MVP: one qubit
- [x] Simulator with tests
- [x] 3D sphere: large, grab and rotate
- [ ] English and Ukrainian from the start: English written first, Ukrainian alongside, both physics-checked
- [x] Sample topic "Measurement" (`src/course/`)
- [ ] The team approves the sample
- [x] Gates topic
- [x] Sphere and phase topic, with the "Autopilot" challenge (`src/course/phase.ts`, rules in `autopilot.ts`)
- [x] Topic: qubit (`src/course/qubit.ts`). Its tasks are our own, not from textbooks as first planned; the team should confirm that
- [x] The matching Qiskit code under lessons and solved tasks, read-only
- [x] "Challenge a friend": a link with the answer hidden (`#task=<id>`, strict parsing)
- [x] "Stuck?" panel: outside places to ask (no in-game hints, team decision)
- [x] Look and motion pass (below; "opens straight on a question" and the ghost guess no longer apply to the topic shape)
- [ ] Three people try it
- [ ] README, AI-use disclosure, licence, demo video, submission

Numeric answers are computed by the simulator; multiple-choice keys are written by hand and checked against it. Where the textbook prints a result, ours matches. The Ukrainian texts need a read by a team member.

**Done when:** a new person finishes the Measurement topic without help, on a modest laptop and a phone.

**Look and motion:** opens straight on a question, no menu; your ghost guess stays while the real arrow swings to its place with a trail; 100 shots fall into two piles; dark theme with one accent colour; one line of story per mission; calmer motion for those who ask for it.

### 2. The full one-qubit journey
- [ ] All six drafted missions
- [x] Finale: BB84, "catch the spy" (`src/course/spy.ts`, game logic in `bb84.ts`)
- [x] Flat (SVG) view for computers without WebGL (`src/ui/FlatSphere.tsx`)

### 3. Quantum programming
- [ ] Circuit view and editor
- [x] Two qubits, `cx`, entanglement, Deutsch and 2-qubit Grover (four signed amplitude bars instead of spheres)
- [x] Player writes a small circuit to reach a goal (one and two qubits, `course/write.ts`)

### 4. People
- [ ] Our own GitHub Discussions, once someone commits to answering
- [ ] Questions attached to states, shown in the app
- [ ] Links onward to QCoder and QHack
- [ ] Local study groups
- [ ] A backend and ranking only if real users ask

**Not building now:** accounts, our own ranking, job offers, mobile app.

## How it is built
- TypeScript, Vite, Three.js, Preact; static site on GitHub Pages; no server.
- Every experiment is a small circuit, so share links, missions, more qubits and the Qiskit view use one format.
- Details: [ARCHITECTURE.md](ARCHITECTURE.md).

## Security
Now: no accounts or personal data, strict checking of links and content, content security policy, few dependencies, locked-down CI. Later layers come with any backend. Details and release checklist: [SECURITY.md](SECURITY.md).

## Where stuck learners go
Quantum Computing Stack Exchange and the QWorld Discord ([research/08](research/08-help-and-resources.md)): outside, in English, not moderated by us, with age rules shown. We found no Ukrainian beginner chat.

## Decisions
| Question | Recommendation |
|---|---|
| Name ("QubitQuest" is taken) | **Decided:** wait; needed before publishing |
| Languages | **Decided:** English first, Ukrainian in parallel |
| Look | **Decided:** clean lab with a light story |
| Finale | **Decided:** BB84 "catch the spy" |
| Site owner | A separate free GitHub organisation |
| Licence | MIT for code, CC BY 4.0 for texts |
| Who will answer questions later | Nobody yet, so no own forum in the MVP |
| Email in public commit history | Use GitHub's `noreply` address |
| `qubit-quest-docs.zip` | Do not commit it |

## Risks
- **Similar games exist** ([research/01](research/01-competitors.md)). Our difference must be predicting and picturing, not the sphere.
- **No reason to return yet.** We do not claim one.
- **Scope grows.** Stage 1 first. We have not estimated whether it fits the hackathon.
- **Wrong physics.** Every text passes `quantum-verifier`.
- **Team cannot explain AI-written code** to judges. Each member reads and can explain their part.

The hackathon's own deadline and requirements are in [hackathon.md](hackathon.md).

## How the agents work together
`researcher` → plan → `idea-critic` · `level-designer` → `quantum-verifier` → `slop-checker` · `coder` → `code-reviewer` + `qa` · `fact-checker` before anything public. The main session passes results between them.
