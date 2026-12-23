# Euclid's Elements — Book I Interactive Proof Explorer User Manual

Welcome to **Euclid's Elements — Book I Interactive Dependency & Proof Explorer**, an interactive Master/Detail workbench built from scratch in TypeScript + React to explore the axiomatic structure and step-by-step geometric proofs of **Euclid's Elements, Book I** (Definitions, Postulates, Common Notions, and Propositions **I.1** through **I.48**).

---

## 1. Workspace Layout Overview

The application uses a calm editorial **Master / Detail split workspace**:

- **Top Header Bar:** Displays the project title, a **Dependency Tree** trigger (`T`) to open the full-screen dependency explorer, a **`? Shortcuts`** keyboard help popover, and version (`v0.1.0`).
- **Left Master Pane:** Defaults to a scannable categorized **Outline** navigator (**44 entries · 163 dependencies**) showing ID pills, human-readable titles, and relationship tags (`Prerequisite` / `Uses this`), with a 1-click toggle to the **Graph** view, an expand icon (`⤢`), search box, and category filters.
- **Right Detail Pane:** Displays a compact category + ID eyebrow, serif title with sequential `← Prev` / `Next →` navigation, concise statement, clickable `"Builds on"` prerequisite pills, and a **side-by-side** desktop workspace placing the **Hero Proof Canvas** next to the synchronized **Construction Steps** list.
- **Bottom Footer Bar:** Displays a minimal status bar with Book I entry and dependency counts.

---

## 2. Exploring the Dependency Tree (Full-Screen, Outline & Sidebar Graph)

The **Book I Dependency Tree** maps every Definition, Postulate, Common Notion, and Proposition as a Directed Acyclic Graph (DAG) arranged in topological dependency layers—with foundational axioms at the top and deeper theorems such as **I.47** and **I.48** at the bottom.

![Full-Screen Book I Dependency Tree View](./screenshots/01_master_dependency_tree.png)

### How to navigate the Book I catalog & tree

1. **Open the Full-Screen Dependency Tree:** Click **Dependency Tree** in the top header, click **`⤢`** in the sidebar header or **`⤢ Full Screen`** in the sidebar Graph toolbar, or press **`T`** from anywhere:
   - Displays all 44 entries as spacious ID + title cards with drag-to-pan, scroll-wheel zoom, `− / Fit / 100% / +` controls, search, and category filters.
   - Keeps unrelated lattice edges whisper-faint while highlighting direct **Prerequisites** (amber arrows) and **Uses this** dependents (emerald arrows) cleanly.
   - Click any node to inspect its statement and direct links in the floating **Inspector Card**, or double-click / click **Open Proof →** (or press **`Esc`**) to return to the proof workbench.
2. **Browse the Sidebar Outline & Graph:** Switch between **Outline** and **Graph** in the Master sidebar. Related entries highlight in amber (`Prerequisite`) and emerald (`Uses this`).
3. **Search Book I entries:** Type an ID or keyword (such as `I.47`, `Pythagoras`, or `Post.3`) in the search box—or press `/` from anywhere—to highlight matching entries.
4. **Filter by category:** Click **All**, **Defs**, **Post.**, **Notions**, or **Props** to narrow the catalog.

---

## 3. Animated Proof Playback & Step Algorithm

Selecting any proof populates the **Interactive Proof Canvas** and synchronized **Construction Algorithm** list below it.

![Animated Proof Playback on Proposition I.1](./screenshots/02_animated_proof_playback.png)

### Step-by-step playback controls

1. **Streamlined canvas control bar:**
   - **Play / Pause (`▶ Play`):** Automatically steps forward through every point, segment, circle, polygon highlight, and invariant assertion.
   - **Prev (`◀`) / Next (`▶`):** Advances or rewinds one Euclidean ruler-and-compass instruction at a time.
   - **Interactive Scrubber Slider:** Drag smoothly across steps `0..N` with a live `Step N / M` counter.
   - **Speed Cycle (`1×`):** Cycles animation speed through `0.5×`, `1×`, `2×`, and `4×`.
   - **Show Guides toggle:** Defaults to clean focused framing (showing only the active step's compass arcs/guides); toggle **Show Guides** ON to inspect all auxiliary construction circles and helper points.
   - **Vertices toggle:** Expands or collapses the numeric `(x, y)` **Vertices** coordinate drawer on demand (while keeping direct canvas handle dragging always active).
2. **Live compass & straightedge animation:** As each step activates, compass circles sweep cleanly around their center point and straightedge lines extend progressively from endpoint to endpoint with a blue drafting indicator (shown mid-stroke on Proposition **I.1** above).
3. **Side-by-side Construction Steps:**
   - Click any step row to jump immediately to that moment in the construction.
   - Inspect live numeric equality badges (`✓ 4.00 = 4.00`) emitted by Euclidean `ASSERT_EQUAL` checks for lengths and angles.
   - Click any **amber prerequisite pill** inside a step row or in the **Builds on** header row to jump directly to that referenced axiom or proposition.
4. **Hover coordinate readout:** Hover over any constructed point (`A`, `B`, `C`, etc.) on the canvas to view its exact live `(x, y)` world coordinates in the caption pill.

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
2. **Precision coordinate inputs:** Click the **Vertices** button in the canvas control bar to expand the collapsible **Vertices** drawer directly beneath the controls and type exact `(x, y)` decimal coordinates (for example, moving `A`, `B`, and `C` in **Proposition I.32**). Modified vertex chips highlight with a blue outline.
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
| `T` | Toggle the **Full-Screen Dependency Tree** (`Esc` closes) | Anywhere |
| `/` | Focus the active Book I search input (`Esc` blurs back out) | Anywhere |
| `R` | Reset modified starting vertices back to defaults | Whenever custom vertex overrides are active |
| `?` | Toggle the **`? Shortcuts`** popover in the top header | Proof Workbench |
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
