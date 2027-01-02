# cosmo-quant: Qubit lab

H twice on |0⟩ always gives 0. Put a Z between them and you always get 1, although Z alone changes no odds. Qubit lab helps you picture why: short lessons, a 3D Bloch sphere and textbook tasks, in English and Ukrainian. For first and second year students and curious beginners.

**Try it:** https://cosmo-quant-production.up.railway.app

![The first puzzle: two H gates next to the Bloch sphere](docs/screenshot.png)

Working name; early stage. Plan: [docs/PLAN.md](docs/PLAN.md).

## Try this
On the first screen, answer `H H`, then `H Z H`, and watch both flights. The last two puzzles hide the sphere until you answer.

## How it works
A static site: TypeScript, Preact and Three.js, with our own one-qubit simulator and no server.

| Folder | What is in it |
|---|---|
| `src/sim/` | The qubit: gates, measurement, the arrow's position |
| `src/course/` | Puzzles, lessons, tasks and game rules, with no interface code |
| `src/ui/` | Screens and the English and Ukrainian strings |
| `src/render/` | The 3D sphere |

One puzzle answer, from click to result:
1. `ui/Puzzles.tsx` collects the points you picked and calls `isRight`.
2. `endsOf` in `course/puzzles.ts` runs the circuit from |0⟩ through `sim/qubit.ts`. No answer key is typed in.
3. Your first result is saved in the browser, and `flight` gives the sphere the path to draw.

## Run it
Needs Node.js 22.12 or a later 22.x, 24.x, or 26 and newer.

```
npm ci
npm run dev       # development
npm test          # simulator, task and language tests
npm run build     # type check and production build into dist/
npm run preview   # serve the build
```

## Publish (repository owner)
The main site runs on Railway, which builds the `main` branch from this repository (variables `RAILPACK_NODE_VERSION=24` and `RAILPACK_SPA_OUTPUT_DIR=dist`, no start command). The steps below are for the second copy on GitHub Pages, where nothing is published automatically. Read the release checklist in [docs/SECURITY.md](docs/SECURITY.md), section 9, first.

1. Commit and push to `main` first. On the free plan the repository must be public.
2. On GitHub: Settings, Pages, "Build and deployment", set Source to "GitHub Actions".
3. Settings, Environments, `github-pages` (create it if it is missing): allow deployments from `main` only.
4. Actions, "Deploy to GitHub Pages", "Run workflow" on `main`. The run shows the site address.
5. Settings, Pages: check that "Enforce HTTPS" is on.

## Works now
- The start screen "Can you picture it?": seven puzzles. Read a few lines of Qiskit, say where the arrow ends, then watch it fly; the last two hide the sphere until you answer
- Topics "Measurement" and "Gates": a short lesson, textbook tasks with an optional 3D view, one challenge each
- Topic "Sphere and phase": a lesson with the S gate and complex amplitudes, textbook tasks and the game "Autopilot" (build a program of H and S, predict where it takes another start, then watch it fly)
- Topic "Catch the spy" (BB84): a lesson, textbook questions and the game "Three nights on the line"
- Free lab: gates X, Y, Z, H, S, measurement, 100 shots
- 3D sphere: drag or arrow keys to turn, animated gate rotations with a trail
- Without WebGL, a flat view instead of the 3D sphere: the state from the side and from above
- Phase dials, chance of 0, sliders to prepare any state
- English and Ukrainian
- A "Stuck?" panel on every task with outside places to ask
- The matching Qiskit code under single-qubit lesson steps without a mid-way measurement, and under numeric tasks once answered or the solution is opened
- "Challenge a friend": a link that opens a task with the answer hidden
- Solved tasks and first puzzle answers are remembered in your browser only

## Privacy
No accounts, no analytics, and the app sends nothing anywhere. Your solved tasks, first puzzle answers and language stay in this browser; clearing the site data removes them. The services that host the site, [Railway](https://railway.com/legal/privacy) and, for the second copy, [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), can log visitor IP addresses.

## Licence
Code: [MIT](LICENSE). Lessons, tasks and interface texts: [CC BY 4.0](LICENSE-TEXTS.md).

## Credits
[Three.js](https://github.com/mrdoob/three.js) (MIT), [Preact](https://github.com/preactjs/preact) (MIT). Built with Vite (MIT), Vitest (MIT), TypeScript (Apache-2.0). Licence texts shipped with the site: [public/third-party-licenses.txt](public/third-party-licenses.txt).

Tasks in the topics "Measurement" and "Gates" are adapted and translated from [QWorld Bronze-Qiskit](https://gitlab.com/qworld/bronze-qiskit) by Abuzer Yakaryilmaz, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Practice tasks in "Sphere and phase" are adapted and translated from two sources. From [QWorld Silver](https://gitlab.com/qworld/silver), text by Maksim Dimitrijev, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): Task 1 of "C05 Global and Local Phase" and Task 2 of "C08 Operations on Bloch Sphere". Changes: the first was split into three numeric questions, each asking for one of the two probabilities, and the second made multiple-choice; both were reworded with added explanations; the solutions are ours; no code was taken. From section 6.8, questions 9 and 11, of Quantum Computing for the Quantum Curious (authors and link below, CC BY 4.0). Changes: both were made multiple-choice and reworded; question 9 no longer asks for matrix multiplication; question 11 no longer asks to use the IBM simulator and asks for which states the counts change; the solutions are ours. The lesson and the "Autopilot" challenge are our own.

The questions in "Catch the spy" are adapted and translated from section 5.7 of C. Hughes, J. Isaacson, A. Perry, R. F. Sun, J. Turner, [Quantum Computing for the Quantum Curious](https://link.springer.com/book/10.1007/978-3-030-61601-4) (Springer, 2021), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: the questions were made multiple-choice and reworded; two now ask only about detection (the book also asks that Eve learns the bit), conditions were added and one question was omitted; the solutions are ours. The game is based on the protocol in sections 5.3 and 5.4 of the same book.

## AI use
Research notes, design documents, code, tests and lesson texts were mostly written with Claude Code (Anthropic), including checks by several AI agents. The team chose the problem and direction and asked for changes. Keep this section accurate as the project changes.
