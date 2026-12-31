# cosmo-quant: Qubit lab

Helps people picture what a qubit does: read a short lesson, try it on a large 3D Bloch sphere, then solve textbook tasks. English and Ukrainian.

Working name; early stage. Plan: [docs/PLAN.md](docs/PLAN.md).

## Run it
Needs Node.js 22.12 or newer.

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
- Phase dials, chance of 0, sliders to prepare any state
- English and Ukrainian
- A "Stuck?" panel on every task with outside places to ask
- The matching Qiskit code under lessons and under numeric tasks once answered or the solution is opened
- "Challenge a friend": a link that opens a task with the answer hidden
- Solved tasks and opened solutions are remembered in your browser only

## Credits
[Three.js](https://github.com/mrdoob/three.js) (MIT), [Preact](https://github.com/preactjs/preact) (MIT). Built with Vite (MIT), Vitest (MIT), TypeScript (Apache-2.0). Licence texts shipped with the site: [public/third-party-licenses.txt](public/third-party-licenses.txt).

Tasks in the topics are adapted and translated from [QWorld Bronze-Qiskit](https://gitlab.com/qworld/bronze-qiskit) by Abuzer Yakaryilmaz, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## AI use
Research notes, design documents and code were written with Claude Code (Anthropic), directed and reviewed by the team. Keep this section accurate as the project changes.
