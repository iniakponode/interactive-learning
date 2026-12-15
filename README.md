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

## Access, grades and public visits

- Courses default to **Private**. An active Firebase administrator can change each course under **Course access** on the [staff dashboard](docs/instructor.html). Public visitors can study lessons and use practice activities. Graded labs, weekly quizzes and midterms require a private course and an authorised account.
- Lecturers and teaching assistants can view and download grades for their assigned courses. Existing lab rows remain available. The gradebook retains the best score for each weekly quiz and midterm, following the courses' existing retake policy. Final mock exams remain practice activities.
- The public traffic dashboard counts course opens and lesson views while courses are public. The portal sends visits in batches and Cloudflare D1 stores daily totals by course and lesson. This uses no Firestore writes for traffic. The analytics database stores no student details, visitor IDs or analytics cookies.
- Studying cached lessons on an already enrolled device can still work offline. Loading graded material and submitting quiz or midterm answers requires a connection. Previously opened browser-graded labs can continue locally and queue their receipts for later sync when permitted.

### Free-plan rollout

GitHub Pages hosts the portal. Firebase Spark provides sign-in and Firestore, and Cloudflare Workers Free runs the grading API with D1 for public traffic. Students sign in again with their existing matriculation number and access key. Firebase staff identities use their active `staff_accounts` profiles. The Worker writes to the current gradebook collections and uses the same lab record IDs.

Keep the assessment bank in private storage. In an authorised checkout, put the bank in `functions/assessment-bank/`. If the initial bank needs rebuilding, run the first two commands below. Later changes belong in the private bank. The preparation step verifies each course bank and generates the Worker entry for bundling.

```sh
npm install
node scripts/extract-assessment-bank.cjs 4e6b6b2c7f928d5d3d8cfd23ee3da3d0f41abaf4
node workers/prepare-bank.cjs
node --test functions/grading.test.cjs workers/worker.test.mjs
```

Use Node.js 22.13 or later for the local tests. In Cloudflare, use a Workers Free account and create a free D1 database. From the repository root, the following commands sign in and create the database.

```sh
npx wrangler login
npx wrangler d1 create interactive-learning-visits
```

Copy the resulting D1 database ID into `workers/wrangler.jsonc`. Set `PORTAL_ORIGINS` to the portal's actual HTTPS origin. The default covers its GitHub Pages address. For a staging portal, update the origin and Firebase project in both the Worker and the browser configuration.

Use a dedicated service account in the Firebase project's Google Cloud project with the Cloud Datastore User role for Firestore reads and writes. Store its service account JSON as the encrypted Worker secret `FIREBASE_SERVICE_ACCOUNT`. Deploy the Worker before setting the browser URL. Wrangler accepts the secret on standard input. Keep the key outside the repository and the published site. [Cloud Firestore REST authorisation](https://firebase.google.com/docs/firestore/use-rest-api) and [Firebase custom token signing](https://firebase.google.com/docs/auth/admin/create-custom-tokens).

```sh
npx wrangler d1 migrations apply interactive-learning-visits --remote --config workers/wrangler.jsonc
npx wrangler deploy --config workers/wrangler.jsonc
npx wrangler secret put FIREBASE_SERVICE_ACCOUNT --config workers/wrangler.jsonc < /private/path/worker-service-account.json
```

In `docs/firebase-config.js`, set `gradingApiUrl` to the deployed Worker HTTPS URL followed by `/api/portal`. Release the updated GitHub Pages files and Firestore rules in the same deployment window.

```sh
firebase deploy --only firestore:rules --project cs-interactive-learning
```

Use a test project first. Check enrolled and unassigned accounts, staff CSV scope, and the Private → Public → Private sequence while a learner has an attempt open. Existing quizzes and midterms now grade on the server. The NLP configuration labs also grade on the server. Browser code labs retain their existing client-side execution and receipt model.

GitHub Pages continues to host lesson assets publicly. Private mode gates the course interface and the server enforces access to graded materials and submissions. Previously published course files and answer keys may still exist in the repository history or copies. Use a fresh private bank for future high-stakes assessments.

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
