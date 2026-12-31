# cosmo-quant: Qubit lab

Helps people picture what a qubit does: predict where the arrow will go, then watch it on a large 3D Bloch sphere you can turn. English and Ukrainian.

Working name; early stage. Plan: [docs/PLAN.md](docs/PLAN.md).

## Run it
Needs Node.js 22.12 or newer.

```
npm ci
npm run dev       # development
npm test          # simulator, mission and language tests
npm run build     # type check and production build into dist/
npm run preview   # serve the build
```

## Works now
- Three missions: arrow height and chances, gates X and H with the arrow hidden, relative phase
- Free lab: gates X, Y, Z, H, S, measurement, 100 shots
- 3D sphere: drag or arrow keys to turn, animated gate rotations with a trail
- Phase dials, chance of 0, sliders to prepare any state
- English and Ukrainian
- Progress is saved in your browser only

Share and challenge links, the "Stuck?" panel and the Qiskit view are not built yet.

## Credits
[Three.js](https://github.com/mrdoob/three.js) (MIT), [Preact](https://github.com/preactjs/preact) (MIT). Built with Vite (MIT), Vitest (MIT), TypeScript (Apache-2.0).

## AI use
Research notes, design documents and code were written with Claude Code (Anthropic), directed and reviewed by the team. Keep this section accurate as the project changes.
