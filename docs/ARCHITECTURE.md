# Architecture

> **Written before the code and out of date in places.** For what is built, read "How it works" in the [README](../README.md).
> Draft written by AI (Claude), 31.12.2026. Sizes and speeds below are targets, not measurements. Security is in [SECURITY.md](SECURITY.md).

## Stage 1 (overrides the rest where they differ)

The design below is the direction. The MVP builds only this, following [PLAN.md](PLAN.md):
- four folders: `sim`, `missions`, `ui` (with rendering), `share`; `sim` still uses no DOM;
- missions as typed TypeScript objects (JSON and a validator when outside contributors appear);
- two strings files, `en.ts` and `uk.ts`, with one test that their keys match, and a language switch;
- one qubit, no ensembles, controls or multi-qubit syntax;
- 3D view only; without WebGL the state is shown as text (SVG view in stage 2);
- checks: type check, unit tests, hostile-link tests, one manual phone check;
- no "ask" button and no Discussions yet: a panel with outside links.

## 1. Shape

A static single-page app. No server, no accounts, no analytics. All physics runs in the browser; progress stays in the browser.

**Stack:** TypeScript, Vite, Three.js, Preact, Vitest, Playwright, GitHub Actions, GitHub Pages. Runtime dependencies are limited to Three.js and Preact.

## 2. Modules

| Module | Does | May import |
|---|---|---|
| `sim` | Complex state vectors, gates, measurement, probabilities, Bloch vectors | nothing |
| `engine` | Mission state machine (predict, run, compare, explain), scoring | `sim` |
| `content` | Missions as JSON, plus their validator | `engine` types |
| `share` | State and ops to URL fragment and back | `sim` types |
| `i18n` | Message lookup, plurals, locale files | nothing |
| `render` | Draws a view model (arrow, axis, trail, ghost guess); 3D and SVG versions | nothing |
| `ui` | Preact components, controls, text | all of the above |
| `app` | Start-up, hash routing, local storage, external link config | all |

Rules, enforced by a lint rule or a test:

- `sim`, `engine` and `share` use no DOM, no Three.js, no `Math.random` (the random generator is passed in).
- `render` never computes physics. It receives vectors and draws them.
- `ui` holds no mission logic. It shows the engine's current step and sends it events.

## 3. Simulation

- **State:** `{ n, re: Float64Array, im: Float64Array }` with 2^n amplitudes. Global phase is kept, because mission 5 shows it.
- **Mixed preparation:** an ensemble `[{ weight, state }]`. A pure state is an ensemble of one. This covers the random box of mission 4 without a density-matrix engine.
- **Program:** every experiment is a small circuit, even with one qubit:

```ts
type Op =
  | { kind: "gate"; name: "x"|"y"|"z"|"h"|"rx"|"ry"|"rz"|"p"|"gphase"; target: number; controls?: number[]; angle?: number }
  | { kind: "measure"; target: number; axis: { theta: number; phi: number } };
```

`ry` is the tilt control, `p` turns only the |1⟩ dial, `gphase` turns both, `axis` is the rotatable detector.

- **Two ways to run:** `sample(program, rng)` gives one shot. `probabilities(program)` gives the exact distribution by following both branches of each measurement. Predictions are scored against the exact value, never against a sample.
- **Bloch vector:** computed per qubit by partial trace, averaged over the ensemble. Length 1 means pure; shorter means mixed or entangled.
- **Conventions:** |0⟩ top (+z), |+⟩ front (+x), |+i⟩ right (+y). Qubit 0 is the least significant bit, as in Qiskit ([IBM guide](https://quantum.cloud.ibm.com/docs/guides/bit-ordering), [source](https://raw.githubusercontent.com/Qiskit/documentation/main/docs/qiskit/bit-ordering.ipynb)). In Three.js, where y is up, physics (x, y, z) maps to scene (y, z, x). This mapping lives in one function with a test.

## 4. Mission content

One JSON file per mission. It holds no text, only message keys, and no expressions or code.

```json
{
  "schema": 1,
  "id": "m1-arrow-height",
  "tools": ["ry", "detector-z", "shots"],
  "steps": [
    { "type": "predict",
      "prompt": "m1.q1",
      "program": [{ "kind": "gate", "name": "ry", "target": 0, "angle": 60 },
                  { "kind": "measure", "target": 0, "axis": { "theta": 0, "phi": 0 } }],
      "answer": { "kind": "count", "of": "0", "shots": 100, "tolerance": 5 },
      "feedback": [{ "near": 67, "within": 1, "say": "m1.fb.split-angle" },
                   { "near": 50, "within": 0, "say": "m1.fb.equator" }],
      "explain": { "intuition": "m1.ex.i", "precise": "m1.ex.p", "math": "m1.ex.m" } }
  ]
}
```

- Step types are a closed list: `explore`, `predict` (answer is a count, a point or a choice), `task` (reach a target), `identify` (hidden variants: boxes, locked qubits), `check`. A new type means one engine handler and one component.
- The correct answer is **not written in the file**. The engine derives it from the program with `sim`, so content cannot disagree with the physics. Feedback values for wrong answers are written by hand and reviewed.
- Blind mode is a flag on a `point` step: a pool of start states, pass distance 0.26 of the radius, two correct first answers in a row. The guess is entered as θ, φ and length.
- Explanation depth is one setting: intuition shows after the run, precise and math open on request.
- The six missions are drafted in [levels/01-first-missions.md](levels/01-first-missions.md) (Ukrainian). Their wording needs a second physics check before it goes in.

## 5. Rendering and fallback

```ts
interface SphereView { mount(el: HTMLElement): void; show(model: SphereModel): void; dispose(): void }
```

- `ThreeSphere`: the main view. Loaded with a dynamic import, so text and controls appear first.
- `SvgSphere`: two flat projections (front and top) with the same arrow, ghost and axis. Used when WebGL 2 is missing (Three.js [dropped WebGL 1 in r163](https://raw.githubusercontent.com/mrdoob/three.js/dev/src/renderers/WebGLRenderer.js)), when the context is lost, or when the user picks "simple view".
- Build `SvgSphere` first. It tests the interface and lets missions be built before the 3D work.

The "stylish" look lives in one theme file (colours, type, line weights) used by both views and the UI.

## 6. Languages

- `src/i18n/locales/en/*.json`, later `uk/`. Flat keys, plain text, named placeholders, no HTML. Plurals through `Intl.PluralRules`.
- No user-facing string in components. A test fails if a key used by a mission is missing or locales differ.
- Math is Unicode text in the MVP. Add a math library only if that proves unreadable, and check it against the content security policy first.

## 7. Share links and "ask about this state"

```
#/lab?v=1&n=1&c=ry:60,x,p:180&hide=0&d=precise&l=en
#/m/m4-two-boxes?v=1&l=en
```

- The fragment stays out of server requests and needs no server routing on Pages.
- State is stored as the ops applied to |0…0⟩, so the same format carries circuits later. Gate syntax for more qubits: `x@1`, `x@1^0` (control 0).
- Decoder limits: known keys only, allow-listed gate names, finite angles within ±360, at most 64 ops and 1000 characters, `n=1` in version 1. Anything else gives "this link is not valid" and an empty lab.
- `v` is checked first. Old versions keep working.
- Mixtures and hidden variants are not encoded; their links point to the mission.

**Ask about this state** builds a short text (gates, angles, probabilities, share link), offers "copy", and opens the answer place from a config file. The text has no field the link author can write freely. First choice: a Q&A category in our GitHub Discussions (posting needs a signed-in account, [age 13+](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service)). Prefilling the title and body by URL is **unverified**: GitHub's docs describe it for issues, not Discussions, so copy-and-paste is the baseline. Embedded comments with [giscus](https://giscus.app) (free, MIT, needs a public repo with Discussions) come later, see SECURITY.md.

## 8. Extension path

| Step | What is added | What stays |
|---|---|---|
| Circuits | Circuit editor in `ui`, more steps in `content` | `Op[]`, `sample`, share format |
| N qubits | Controlled gates, amplitude bars or circle notation, correlation table; cap about 8 qubits in the UI | State layout, engine |
| Entanglement | A new view. Separate Bloch spheres **cannot** show it: each qubit of a Bell pair sits at the centre, identical to a random mixture | `sim` |
| BB84 "catch the spy" | Missions that sample many shots with an optional eavesdropper measurement | `sim` (seeded sampling), `identify` steps |
| Qiskit view | A pure function `Op[]` to Python text, shown read-only. Tested against Qiskit results | Programs |
| Ukrainian | Locale files | Code |
| Community, contests | Links to [QCoder](https://www.qcoder.jp/en) and [QHack](https://qhack.ai) first; a backend only if real users need it | Static app |
| Weekly task with a board | Server that re-runs the submitted `Op[]` with the same `sim` package | `sim`, `share` |

## 9. Folder layout

```
src/{sim,engine,share,i18n,render,ui,app}/   tests beside the code (*.test.ts)
src/content/missions/*.json
public/                                      static assets, with licences
tests/e2e/                                   Playwright
tests/fixtures/                              reference results (JSON)
scripts/reference.py                         Qiskit script that writes the fixtures
docs/   .github/workflows/
index.html  vite.config.ts  package.json  package-lock.json
```

## 10. Testing

| What | How |
|---|---|
| Gates and probabilities | Unit tests: unitarity, norm, known states, equality up to global phase; random programs; fixtures from Qiskit |
| Missions | Every file validates, every key exists, every mission can be completed by the engine, known wrong answers trigger their feedback |
| Share links | Round trip, plus a table of hostile inputs |
| UI | Playwright: one full mission, a shared link, SVG fallback, keyboard only, axe accessibility check, no CSP violations in the console |
| Learning | Not an automated test. A short pre/post task and a few real people (see research/03-evaluation.md) |

## 11. Deploy

Pull request: type check, lint, unit tests, build, end-to-end tests. Push to `main`: the same, then publish with the [official Pages actions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Set the Vite `base` to the repository path. Roll back by reverting the commit.

Cost: standard runners are [free for public repositories](https://docs.github.com/en/billing/concepts/product-billing/github-actions). Pages [limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits): site up to 1 GB, soft 100 GB per month, not for commercial SaaS.

## 12. Weak-laptop budget

| Item | Target |
|---|---|
| Total first download | under 400 KB gzip; check in CI |
| Text and controls usable | under 2 s on a mid-range connection |
| Animation | 30 fps or better on integrated graphics |
| Idle | no render loop; draw only when something changes |
| Scene | pixel ratio capped at 1.5, under 20k triangles, no shadows or post-processing |
| 100 shots | sampled at once, shown as one short animation |
| Development | `npm run dev` and unit tests work on one modest laptop; browser tests can run in CI |

## 13. Accessibility

- Everything works from the keyboard. θ, φ and length have sliders and number fields; dragging on the sphere is optional.
- The state is also text: "60° from |0⟩ towards |+⟩, chance of 0: 75%". Results are announced through a live region.
- `prefers-reduced-motion` replaces rotations with before/after plus a trail.
- Meaning never relies on colour alone. Contrast meets WCAG AA. Usable at 200% zoom and on a phone screen.
- Blind mode can be completed with sliders and text, without seeing the sphere.

## 14. Decisions and rejected alternatives

| Decision | Rejected | Why |
|---|---|---|
| Static app, no server | Java, Python or Node backend | Nothing in the MVP needs one; a server adds cost and attack surface |
| TypeScript | Plain JavaScript | Types hold the module contracts for a part-time team |
| TypeScript | Dart / Flutter web | Heavier download, canvas UI is harder to make accessible |
| Own small simulator | Pyodide + Qiskit, quantum JS libraries | One qubit is a few dozen lines; Python in the browser is far too heavy. Qiskit is used to check us |
| Three.js (MIT) | Babylon.js, raw WebGL, CSS 3D | Enough features, widely documented; raw WebGL costs time |
| Preact (MIT) | React, Svelte, no framework | Small, escapes text by default; hand-written DOM updates get messy with steps and languages |
| Vite (MIT) | Webpack, no build | Simple configuration, fast on a weak machine |
| JSON missions | Missions in TypeScript, a scripting language | Contributors edit data, not code; nothing to execute |
| Hash routes | Path routes | Pages has no rewrite rules we know of |
| GitHub Pages | Netlify, Vercel, Cloudflare Pages | No extra account or provider. Revisit if we need HTTP headers |

## 15. Build order (no dates)

See [PLAN.md](PLAN.md). Each step leaves a working site.

## Open decisions

1. **Name.** "QubitQuest" is taken.
2. **Owner of the site.** A separate GitHub organisation is recommended (see SECURITY.md, shared origin).
3. **Licence.** Suggested: MIT for code, CC BY 4.0 for texts.
4. **Answer place.** Our Discussions, [QC Stack Exchange](https://quantumcomputing.stackexchange.com/), or both. We assume an empty forum is worse than none (research/06-pain.md).
5. **Learning data.** The mission draft wants anonymous logs; this design has no server. Proposal: local log with an "export my results" button that testers send by choice.
6. **Project language.** CLAUDE.md and `.claude/agents/coder.md` say Ukrainian first; the current plan is English first. Update them if confirmed.
