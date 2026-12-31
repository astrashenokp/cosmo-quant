# cosmo-quant: Qubit lab

H twice on |0⟩ always gives 0. Put a Z between them and you always get 1, although Z alone changes no odds. Qubit lab helps you picture why: short lessons, a 3D Bloch sphere and textbook tasks, in English and Ukrainian. For first and second year students and curious beginners.

Working name; early stage. Plan: [docs/PLAN.md](docs/PLAN.md).

## Run it
Needs Node.js 22.12 or a later 22.x, 24.x, or 26 and newer.

```
npm ci
npm run dev       # development
npm test          # simulator, task and language tests
npm run build     # type check and production build into dist/
npm run preview   # serve the build
```

## Works now
- Topics "Measurement" and "Gates": a short lesson, textbook tasks with an optional 3D view, one challenge each
- Free lab: gates X, Y, Z, H, S, measurement, 100 shots
- 3D sphere: drag or arrow keys to turn, animated gate rotations with a trail
- Without WebGL, a flat view instead of the 3D sphere: the state from the side and from above
- Phase dials, chance of 0, sliders to prepare any state
- English and Ukrainian
- A "Stuck?" panel on every task with outside places to ask
- The matching Qiskit code under lessons and under numeric tasks once answered or the solution is opened
- "Challenge a friend": a link that opens a task with the answer hidden
- Solved tasks and opened solutions are remembered in your browser only

## Licence
Code: [MIT](LICENSE). Lessons, tasks and interface texts: [CC BY 4.0](LICENSE-TEXTS.md).

## Credits
[Three.js](https://github.com/mrdoob/three.js) (MIT), [Preact](https://github.com/preactjs/preact) (MIT). Built with Vite (MIT), Vitest (MIT), TypeScript (Apache-2.0). Licence texts shipped with the site: [public/third-party-licenses.txt](public/third-party-licenses.txt).

Tasks in the topics are adapted and translated from [QWorld Bronze-Qiskit](https://gitlab.com/qworld/bronze-qiskit) by Abuzer Yakaryilmaz, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## AI use
Research notes, design documents, code, tests and lesson texts were mostly written with Claude Code (Anthropic), including checks by several AI agents. The team chose the problem and direction and asked for changes. Keep this section accurate as the project changes.
