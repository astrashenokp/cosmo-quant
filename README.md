# cosmo-quant: Qubit lab

Helps people picture what a qubit does. A large 3D Bloch sphere you can turn, gates you can apply, and the odds and phases next to it. English and Ukrainian.

Working name; early stage. Plan: [docs/PLAN.md](docs/PLAN.md).

## Run it
Needs Node.js 22.12 or newer.

```
npm ci
npm run dev       # development
npm test          # simulator and language tests
npm run build     # type check and production build into dist/
npm run preview   # serve the build
```

## Works now
- One-qubit simulator: gates X, Y, Z, H, S, measurement, 100 shots
- 3D sphere: drag or arrow keys to turn, animated gate rotations with a trail
- Phase dials, chance of 0, sliders to prepare any state
- English and Ukrainian

Missions, share links and the challenge link are not built yet.

## Credits
[Three.js](https://github.com/mrdoob/three.js) (MIT), [Preact](https://github.com/preactjs/preact) (MIT). Built with Vite (MIT), Vitest (MIT), TypeScript (Apache-2.0).

## AI use
Research notes, design documents and code were written with Claude Code (Anthropic), directed and reviewed by the team. Keep this section accurate as the project changes.
