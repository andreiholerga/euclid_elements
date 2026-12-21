# Euclid's Elements — Interactive Book I Proof Explorer

An interactive Master/Detail application representing proofs from **Euclid's *Elements*, Book I** (Definitions, Postulates, Common Notions, and Propositions **I.1 – I.48**) as a directed acyclic dependency graph paired with animated compass-and-straightedge geometric constructions built from scratch in TypeScript and React.

For a visual walkthrough of every screen and interaction, see **[docs/USER_MANUAL.md](docs/USER_MANUAL.md)**.

![Pythagorean Theorem Prop. I.47 Explorer](docs/screenshots/03_pythagoras_i47.png)

---

## Key Features

- **From-Scratch Euclidean Math & DAG Engine (`src/core/`):** Custom immutable 2D vectors (`vec2`), 2×2 matrices (`mat2`), lines, compass circles, line/circle intersection solvers, generic topological DAG (`DAG<T>`), ancestor/descendant BFS reachability, and deterministic layered Sugiyama-style layout (`layoutDAG`) with zero third-party math or graph dependencies.
- **Book I Axiomatic Catalog (`44` nodes · `163` dependency edges):** Models core Definitions (`Def.1`, `Def.2`, `Def.4`, `Def.10`, `Def.15`, `Def.20`, `Def.23`), Postulates (`Post.1`–`Post.5`), Common Notions (`CN.1`–`CN.5`), and Book I Propositions including **I.1–I.16**, **I.22–I.23**, **I.27–I.32**, and **I.46–I.48** (culminating in **I.47** Pythagorean Theorem and its converse **I.48**).
- **Master/Detail Dependency Explorer (`src/ui/`):** Interactive pan/zoom DAG canvas and topologically ordered Outline view with instant search (`/`), category filtering, and live ancestor (amber) / descendant (emerald) dependency highlighting.
- **Animated Construction Player & Step Algorithm:** Progressive straightedge/compass SVG animations with Play/Pause (`Space`), step controls (`←`/`→`, `Home`/`End`), speed presets (`0.5×`–`4×`), verified `ASSERT_EQUAL` algebraic invariants, and clickable prerequisite jump badges.
- **Live Draggable Starting Vertices (`A`, `B`, `C`) & Non-Crashing Validation:** Drag free starting vertices directly on the canvas, edit exact `(x, y)` coordinates, or nudge handles via arrow keys with real-time proof recomputation; degenerate or non-finite configurations trigger a non-crashing recovery banner while preserving the last valid diagram.

---

## Architecture (3-Tier Layered)

```text
euclid_elements/
├── src/
│   ├── core/                     # Layer 1: Pure math & DAG framework (no service/UI imports)
│   │   ├── constants.ts
│   │   ├── dag/                  # dag.ts, dagQueries.ts, dagLayout.ts
│   │   └── math/                 # vec2.ts, mat2.ts, line.ts, circle.ts, intersections.ts
│   ├── services/                 # Layer 2: Validation, proof DSL engine, Book I catalog
│   │   ├── appMetadata.ts
│   │   ├── proofTypes.ts
│   │   ├── proofEngine.ts
│   │   ├── validation.ts
│   │   └── book1/                # foundations.ts, propositions.ts, *Props.ts, treeService.ts,
│   │                             # canvasViewport.ts, interactiveProofService.ts
│   └── ui/                       # Layer 3: Thin React Master/Detail presentation layer
│       ├── App.tsx
│       ├── AppShell.tsx
│       ├── MasterTreePane.tsx
│       ├── DetailProofCanvas.tsx
│       ├── AlgorithmStepList.tsx
│       └── styles.css
├── tests/
│   ├── core/                     # Layer 1 unit tests (constants, dag, math)
│   └── services/                 # Layer 2 unit & integration tests (proofs, validation, services)
└── docs/
    ├── USER_MANUAL.md            # Step-by-step illustrated guide
    ├── screenshots/              # Rendered UI state screenshots
    ├── api/                      # Generated TypeDoc API documentation
    └── coverage/                 # Generated Vitest v8 coverage report (>=99% enforced)
```

---

## Prerequisites

- **Node.js** `>= 20` (verified with `v26.10.0`)
- **npm** `>= 10`

Check your local versions:

```bash
node --version && npm --version
```

---

## Clean-Room Reproducible Setup & Verification

Run the following commands from a fresh shell to clone, install dependencies, verify >=99% test coverage, build the production bundle, and regenerate API documentation:

```bash
git clone https://github.com/andreiholerga/euclid_elements.git
cd euclid_elements
npm install && npm run coverage && npm run build && npm run docs
```

### Individual npm Scripts

| Command | Purpose | Output / Location |
| :--- | :--- | :--- |
| `npm install` | Install exact locked dependencies from `package-lock.json` | `node_modules/` |
| `npm run dev` | Start local Vite development server with HMR | `http://localhost:5173` |
| `npm run build` | Type-check (`tsc --noEmit`) and create production Vite bundle | `dist/` |
| `npm run preview` | Preview the built production bundle locally | `http://localhost:4173` |
| `npm test` | Run Vitest suite (`22` files, `99` tests) | Console summary |
| `npm run coverage` | Run Vitest with v8 coverage (enforces `>=99%` threshold) | `docs/coverage/index.html` |
| `npm run typecheck` | Run strict TypeScript compiler checks without emitting files | Exit code `0` on pass |
| `npm run docs` | Generate full TypeDoc reference from TSDoc comments | `docs/api/index.html` |

---

## Documentation & Reports

- **User Manual:** [docs/USER_MANUAL.md](docs/USER_MANUAL.md)
- **API Reference:** Open `docs/api/index.html` after `npm run docs`
- **Coverage Report:** Open `docs/coverage/index.html` after `npm run coverage`
