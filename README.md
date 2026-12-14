# CSC 817 / CSC 815 — MSc Internet Technologies Interactive Lab

A comprehensive, 100% browser-based, offline-capable interactive learning platform covering all **14 weeks** of the MSc Computer Science *Internet Technologies* syllabus.

## Highlights
- **Plain, clear English with MSc academic rigor** (RFC 9110, 9114, 9000, 8446, W3C WCAG 2.2, OWASP WSTG, Kurose & Ross, Tanenbaum).
- **4-Step Learning Loop for Every Week**: `1. Understand` → `2. Visualize` (interactive animations) → `3. Live Practical Lab` → `4. Quiz & Check`.
- **Real In-Browser Code Execution**:
  - **HTML / CSS / JS / XML / JSON** live sandboxed preview + console + automated WCAG accessibility checker (Weeks 5–7).
  - **Real Python 3 (Pyodide WebAssembly)** running Flask/FastAPI-style routes, validation, sessions, and REST API tests (Weeks 8 & 10).
  - **Real SQLite 3 (`sql.js` WebAssembly — 100% offline)** executing live SQL CRUD, joins, B-Tree index `EXPLAIN QUERY PLAN`, and ACID transactions (Week 9).
  - **Interactive Protocol, Ops, Security & Performance Simulators** for packet tracing, CIDR subnetting, TCP/UDP, DNS `dig`/`curl`, HTTP/1.1–3 & TLS 1.3, Nginx reverse proxy, OWASP synthetic security patching, and Recharts p50/p95/p99 caching benchmarks (Weeks 1–4, 11–13).
- **Syllabus-Aligned Gradebook & Progress Tracking (`localStorage` + JSON Export/Import)**:
  - **20%** Weekly Practical Labs (automated verification checks + quizzes)
  - **10%** Mid-Course Assessment (Weeks 1–7)
  - **20%** Capstone Project Readiness Studio & Markdown Report Exporter (Week 14)
  - **50%** Comprehensive Final Mock Exam & RFC Flashcards (Week 14)

## Running Locally
```bash
npm install
npm run dev
```
Or build for static hosting (GitHub Pages, Netlify, Firebase Hosting):
```bash
npm run build
npm run preview
```

## Course source and deployment folders

| Course | Source | GitHub Pages build |
| --- | --- | --- |
| COS 201 · C++17 | [courses/cpp](courses/cpp) | [docs/cpp](docs/cpp) |
| COS 202 · Python 3 | [courses/python](courses/python) | [docs/python-prog](docs/python-prog) |
| Statistical Computing | [courses/statistics](courses/statistics) | [docs/stat-comp](docs/stat-comp) |
| Internet Technologies | [src](src) | [docs/csc817](docs/csc817) |
| Introduction to Machine Learning Algorithms | [courses/ml-algorithms](courses/ml-algorithms) | [docs/ml](docs/ml) |
| Data Structures and Algorithms Using Python | [courses/data-structures](courses/data-structures) | [docs/csc723](docs/csc723) |
| Discrete Mathematics | [courses/discrete-math](courses/discrete-math) | [docs/discrete-math](docs/discrete-math) |
| Environmental Artificial Intelligence | [courses/environmental-ai](courses/environmental-ai) | [docs/env-ai](docs/env-ai) |
| Natural Language Processing | [docs/nlp](docs/nlp) | [docs/nlp](docs/nlp) |

From the relevant course folder, run `npm install` and `npm run dev` for local development.
Run `npm run build` to generate the course in `dist/`. Copy the new assets into the
matching GitHub Pages folder and update the script and stylesheet references in its
existing `index.html`. That page also loads the site's access gate and web app manifest.
Update the corresponding asset paths in `docs/sw.js` for the portal's Save Offline feature.

The React courses load figures from `src/data/conceptDiagrams.ts` in concept card order.
Internet Technologies and Data Structures define their cards in `src/components/weeks/`.
The other React courses define theirs in `src/data/weeks1to7.ts` and
`src/data/weeks8to14.ts`. Natural Language Processing runs directly from `docs/nlp/`.
Its figures are keyed by topic and concept card in `components/concept_diagrams.js`.

The animation panel starts with a worked example drawn from the current lesson.
Students can choose another example, step at their own pace, or pause to predict
the next result. Earlier walkthroughs are also available in the example selector.
The courses share the browser player in `docs/lesson-animation.js`.
