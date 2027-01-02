# Plan

Read this first in every session. Update "Status" and the checkboxes when something changes. No dates: we work when we have time.

## Status
- **Phase:** stage 1, new shape (team decision): topic list, and each topic is lesson, textbook tasks, challenge. The sphere is optional in tasks. The "Measurement", "Gates", "Sphere and phase" and "Catch the spy" topics exist (`src/course/`); the earlier three missions were removed (last present in commit `1f62fd3`).
- **Next:** the team sends changes after trying the four topics. The Ukrainian texts of "Sphere and phase" and "Catch the spy" need a read.
- **Deploy:** prepared, not published. `.github/workflows/deploy.yml` runs by hand only; owner steps are in the README. Lint and end-to-end tests (ARCHITECTURE.md, section 11) do not exist yet.

## For judges: the repository (reviewed, not yet done)
Reader: a hackathon judge with a few minutes who may ask about the code. Goal: sees the app working in under a minute.

- [ ] Publish on GitHub Pages (owner, steps in README); then the live link under the first paragraph
- [ ] "Try it" link that opens the sphere ready for H H against H Z H
- [ ] One screenshot under the first paragraph
- [ ] "How it works": the `src/` folders and one answer traced from click to result
- [ ] README order: idea, link, picture, try this, five features, how it works, run it; publish steps move to `docs/`
- [ ] Run it: `git clone` line, `node -v` check, use the live link if Node is old
- [ ] Team, video and known limits (one qubit; not yet tried with learners), with placeholders
- [ ] Workflow that runs tests and build on every push (pinned actions, read-only)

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
- [ ] Topic: qubit. Tasks only from openly licensed textbooks, credited (see research/08); check each licence and solution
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
- [ ] Two qubits, controlled gates, entanglement (needs a new picture: spheres cannot show it)
- [ ] Player writes a small circuit to reach a goal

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
