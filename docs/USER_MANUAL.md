# Euclid's Elements — Book I Interactive Proof Explorer User Manual

Welcome to **Euclid's Elements — Book I Interactive Dependency & Proof Explorer**, an interactive Master/Detail workbench built from scratch in TypeScript + React to explore the axiomatic structure and step-by-step geometric proofs of **Euclid's Elements, Book I** (Definitions, Postulates, Common Notions, and Propositions **I.1** through **I.48**).

---

## 1. Workspace Layout Overview

The application uses a fixed-chrome **Master / Detail split workspace**:

- **Top Header Bar:** Displays the project title and version (`v0.1.0`).
- **Left Master Pane:** Displays the interactive Book I dependency graph (**44 nodes · 163 dependency edges**), sticky search/filter toolbar, zoom controls (`-`, `+`, `Reset`), and live selection summary footer.
- **Right Detail Pane:** Displays the selected entry's category badge, sequential catalog navigation (`← Prev` / `Next →`), classical Euclidean proposition statement, clickable prerequisite pills, **Interactive Proof Canvas**, **Draggable Starting Vertices strip**, and synchronized **Construction Algorithm Step List**.
- **Bottom Footer Bar:** Displays the live keyboard shortcut legend and Book I DAG graph metrics.

---

## 2. Exploring the Master Dependency Tree (DAG & Outline)

The **Master Pane** maps every Definition, Postulate, Common Notion, and Proposition as a Directed Acyclic Graph (DAG) arranged in topological dependency layers—with foundational axioms at the top and deeper theorems such as **I.47** and **I.48** at the bottom.

![Master Dependency Tree View](./screenshots/01_master_dependency_tree.png)

### How to navigate the Master Pane

1. **Click any node in the DAG Tree** to inspect it in the Detail Pane:
   - **Blue node:** Currently selected entry (e.g., `I.31 — Construct Parallel Line`).
   - **Amber nodes & edges:** Direct and transitive **ancestors** (all axioms and earlier propositions required to prove the selected entry).
   - **Emerald nodes & edges:** Direct and transitive **descendants** (later theorems that build on the selected entry, such as `I.32`, `I.46`, `I.47`, and `I.48`).
2. **Search Book I entries:** Type an ID or keyword (such as `I.47`, `Pythagoras`, or `Post.3`) in the sticky search box—or press `/` from anywhere—to highlight matching nodes and fade non-matches.
3. **Filter by category:** Click **All**, **Definitions**, **Postulates**, **Common Notions**, or **Propositions** to narrow the catalog.
4. **Switch to Outline view:** Click **Outline** next to **DAG Tree** to browse a clean scrollable list sorted topologically; click **Clear filters** in the sub-footer whenever a search or category filter is active.
5. **Zoom the DAG canvas:** Use the floating `-`, `100%`, `+`, and `Reset` controls inside the DAG frame.

---

## 3. Animated Proof Playback & Step Algorithm

Selecting any proof populates the **Interactive Proof Canvas** and synchronized **Construction Algorithm** list below it.

![Animated Proof Playback on Proposition I.1](./screenshots/02_animated_proof_playback.png)

### Step-by-step playback controls

1. **Toolbar playback buttons:**
   - **Reset (`⏮`):** Clears the canvas to the empty pre-step state (`Step 0`) so you can watch the construction from scratch.
   - **Prev (`◀`) / Next (`▶`):** Advances or rewinds one Euclidean ruler-and-compass instruction at a time.
   - **Play / Pause (`▶ Play`):** Automatically steps forward through every point, segment, circle, polygon highlight, and invariant assertion.
   - **End (`⏭`):** Jumps directly to the completed final construction.
   - **Speed pills (`0.5×`, `1×`, `2×`, `4×`):** Adjusts both SVG pen/compass animation speed and playback cadence.
2. **Live compass & straightedge animation:** As each step activates, compass circles sweep cleanly around their center point and straightedge lines extend progressively from endpoint to endpoint with a blue drafting indicator (shown mid-stroke on `CA` in Proposition **I.1** above).
3. **Interactive Algorithm Step List:**
   - Click any step row to jump immediately to that moment in the construction.
   - Inspect live numeric equality badges (`✓ 4.00 = 4.00`) emitted by Euclidean `ASSERT_EQUAL` checks for lengths and angles.
   - Click any **amber prerequisite badge** inside a step row (such as `↗ Postulate 1` or `↗ Definition 15`) or in the **Direct prerequisites** bar to jump directly to that referenced axiom or proposition.
4. **Hover coordinate readout:** Hover over any constructed point (`A`, `B`, `C`, etc.) on the canvas to view its exact live `(x, y)` world coordinates in the bottom caption pill.

---

## 4. Featured Construction: Proposition I.47 (Pythagorean Theorem)

By default, the explorer opens on **Proposition I.47 — Pythagorean Theorem** (`64 steps · 4 verified invariants · 37 ancestors`), tying together Definitions (`Def.10`), Postulates (`Post.1`, `Post.3`), Common Notions (`CN.2`), and earlier Book I propositions (`I.4`, `I.12`, `I.14`, `I.31`, `I.46`).

![Proposition I.47 Pythagorean Theorem Diagram](./screenshots/03_pythagoras_i47.png)

- Right-angled triangle **ABC** (`∠BAC = 90°`) is constructed dynamically alongside outward squares **ABFG**, **ACKH**, and hypotenuse square **BCED**.
- Altitude **AL** divides **BCED** into rectangles **BDLM** and **CELM**.
- Auxiliary congruence triangles (**ΔABD ≅ ΔFBC** and **ΔACE ≅ ΔKBC** via **Prop. I.4**) verify geometrically and numerically that:
  $$\text{Area}(BCED) = \text{Area}(ABFG) + \text{Area}(ACKH) \implies AB^2 + AC^2 = BC^2$$

---

## 5. Live Draggable Starting Vertices (`A`, `B`, `C`)

For any proposition with free starting points marked draggable (shown with blue circular handles and dashed outer grip rings on the canvas), you can reshape the starting geometry in real time and watch the entire Euclidean construction and equality assertions recompute dynamically.

![Live Draggable Starting Vertices on Proposition I.32](./screenshots/04_draggable_vertices.png)

### Three ways to move starting vertices

1. **Direct pointer drag on the SVG canvas:** Click and drag any blue vertex handle (`A`, `B`, `C`, etc.). The canvas locks its coordinate frame smoothly during the drag so the figure never jumps under your cursor, and updates live as you move.
2. **Precision coordinate inputs:** Use the **Draggable Starting Vertices** bar directly beneath the canvas caption to type exact `(x, y)` decimal coordinates (for example, moving `A` to `(0.90, 2.85)`, `B` to `(-2.80, -1.00)`, and `C` to `(2.35, -1.00)` in **Proposition I.32**). Modified vertex chips highlight with a blue outline.
3. **Keyboard arrow nudging:** Press `Tab` until focus highlights a draggable vertex handle on the canvas, then press `ArrowLeft`, `ArrowRight`, `ArrowUp`, or `ArrowDown` to nudge by `0.20` units (`Shift + Arrow` nudges by `0.50` units).

Click **Reset Vertices** (or press `R`) at any time to restore the proposition's textbook coordinates.

---

## 6. Degenerate Configuration Validation Banner

All coordinate overrides and geometric intersections are continuously validated before updating the active proof trace. If you drag or type coordinates that collapse a construction into a degenerate configuration—such as making triangle vertices `A`, `B`, and `C` collinear (`y = -1.00`), placing two base endpoints on top of each other, setting compass circles disjoint/tangent where two intersections are required, or entering non-finite coordinates—the application **never crashes or clears the diagram**:

![Friendly Non-Crashing Validation Banner](./screenshots/05_validation_banner.png)

- A prominent **validation banner** appears directly above the canvas explaining the exact failed geometric invariant and step index.
- The canvas continues rendering the **last valid construction** smoothly underneath so you never lose visual context.
- Choose either recovery action right from the banner:
  - **Revert Last Valid:** Restores the most recent valid custom vertex coordinates and clears the warning.
  - **Reset Defaults:** Restores the original default starting vertices.

---

## 7. Keyboard Navigation Reference

Every core workflow supports keyboard navigation without leaving the home row:

| Key | Action | Where Available |
| :--- | :--- | :--- |
| `←` / `→` (or `h` / `l`) | Step backward / forward in the proof algorithm | Anywhere (outside text inputs & focused SVG vertices) |
| `Home` / `End` | Jump to the first step / completed final step | Anywhere |
| `Space` (or `k`) | Toggle **Play / Pause** proof animation | Anywhere (outside buttons & text inputs) |
| `[` / `]` | Jump to the previous / next Book I catalog entry | Anywhere |
| `/` | Focus the Book I search input (`Esc` blurs back out) | Anywhere |
| `R` | Reset modified starting vertices back to defaults | Whenever custom vertex overrides are active |
| `Tab` + `Enter` / `Space` | Navigate and select DAG nodes or Outline entries | Master DAG / Outline / Step List |
| `Tab` + `Arrow` keys | Nudge focused draggable vertex by `0.20` (`Shift`: `0.50`) | SVG canvas draggable vertex handles |

---

## 8. Running & Verifying Locally

Execute these commands from the repository root (`/Users/andreiholerga/proiecte_gabi_mircea/euclid_elements`):

```bash
# Install dependencies
npm install

# Launch local development server
npm run dev

# Run Vitest unit & integration suite with >=99% coverage verification
npm run coverage

# Type-check and build production bundle
npm run build

# Generate TypeDoc API reference into docs/api/
npm run docs
```
