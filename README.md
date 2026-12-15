# Euclid's Elements — Interactive Proof Explorer

An interactive Master/Detail application representing proofs from **Euclid's *Elements*** as a directed dependency graph (rooted in Definitions, Postulates, and Common Notions) paired with animated, step-by-step compass-and-straightedge proof constructions built on a **from-scratch** Euclidean geometry and graph framework.

## Architecture (3-Tier Layered)

```text
src/
├── core/        # Layer 1: From-scratch math (linear algebra, 2D Euclidean geometry, DAG engine)
├── services/    # Layer 2: Validation, proof-step interpreter, Euclid Book I catalog
└── ui/          # Layer 3: Thin React Master/Detail presentation layer
tests/
├── core/        # Isolated unit tests for Layer 1
└── services/    # Unit & integration tests for Layer 2
docs/
├── api/         # Auto-generated TypeDoc API reference
└── coverage/    # Auto-generated Vitest v8 code coverage report (>=99% target)
```

## Prerequisites

- **Node.js** `>= 20` and **npm** `>= 10`

## Installation & Quick Start

```bash
git clone <your-repo-url>
cd euclid_elements
npm install
```

### Run the Application (Development Server)

```bash
npm run dev
```

Open the local URL printed by Vite (default: `http://localhost:5173`).

### Build for Production

```bash
npm run build
```

### Run Unit & Integration Tests

```bash
npm test
```

### Generate Code Coverage Report (>=99% Enforced)

```bash
npm run coverage
```

Open `docs/coverage/index.html` in any browser to inspect line, branch, function, and statement coverage.

### Generate API Documentation (TypeDoc)

```bash
npm run docs
```

Open `docs/api/index.html` in any browser to browse the full API documentation.
