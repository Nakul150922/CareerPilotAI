# CareerPilot AI

**Intelligent Career Decisions, Backed by Transparent Insights.**

CareerPilot AI is a full-stack career intelligence and decision-analysis workspace built with React 19, TypeScript, Express, Tailwind CSS v4, and the Google Gemini SDK (`@google/genai`). It brings together curated occupational dossiers, deterministic 5-year compensation and equity vesting calculators, skill-gap diagnostics, multimodal semantic career matching, document analysis, autonomous deep research, and client-side PDF brief exports inside a single editorial workbench.

> **Evidence Principle:** CareerPilot AI separates deterministic arithmetic models from generative AI synthesis, labels every dataset by source tier, and surfaces assumptions and uncertainties explicitly rather than predicting hiring outcomes or guaranteeing future compensation.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Implemented Functionality](#2-implemented-functionality)
3. [Technology Stack](#3-technology-stack)
4. [Architecture Overview](#4-architecture-overview)
5. [AI Integrations & Billing Requirements](#5-ai-integrations--billing-requirements)
6. [Salary Benchmarks & Evidence Methodology](#6-salary-benchmarks--evidence-methodology)
7. [Installation & Environment Setup](#7-installation--environment-setup)
8. [Development & Verification Results](#8-development--verification-results)
9. [Recommended Portfolio Screenshots](#9-recommended-portfolio-screenshots)
10. [Known Limitations & Roadmap](#10-known-limitations--roadmap)

---

## 1. Project Overview

Evaluating career paths, switching domains, or comparing competing compensation packages often forces candidates to rely on anecdotal forum posts, blended "total compensation" headlines, or generic chat prompts that invent missing market figures.

**CareerPilot AI** addresses those failure modes in one transparent workspace:

- **Unvarnished Role Realities:** Day-to-day responsibilities, credential/licensure barriers, working conditions, and structural stressors sit directly alongside advantages and growth ladders.
- **Deterministic Compensation Modeling:** Salary estimation and 5-year multi-offer vesting comparisons execute deterministic formulas with visible multipliers, cliff schedules, and guaranteed-vs-variable cash splits.
- **Schema-Validated AI Synthesis:** All Google Gemini workflows run strictly server-side with bounded timeouts, transient retry handling, magic-byte file checks, structured JSON schema validation, and explicit `uncertaintyDisclosures`.

---

## 2. Implemented Functionality

- **Overview & Interactive 3D Career Core (`OverviewView`, `CareerCoreVisual`)**
  - Interactive pointer- and keyboard-accessible HTML5 3D canvas cube linking 5 common career challenges (Gap Year, Career Confusion, Skill Gap, Salary Growth, Career Switch) directly to relevant tools.
  - Live Dossier Preview cycling through role trade-offs and multi-currency reference pay bands, plus a 6-card platform directory (`Discover`, `Compare`, `Intelligence`, `Advisor`, `Workspace`, `Trajectory Game`).
- **Occupational Directory & Dossiers (`DiscoverView`, `CareerProfileView`)**
  - **16 curated occupational profiles** spanning **9 domains**: `Software & Systems`, `Data & Machine Learning`, `Product & Design`, `Finance & Risk`, `Healthcare & Informatics`, `Energy & Industrial`, `Operations & Supply Chain`, `Law & Policy`, and `Education & Research`.
  - Filterable by keyword/skill search, remote feasibility, and minimum qualification gate, with multi-currency (`USD`, `INR`, `EUR`, `GBP`) pay tables and public taxonomy provenance (`BLS OOH`, `O*NET`).
  - 8 numbered dossier sections (`01` Day-to-Day Reality through `08` Source References) with interactive technical/soft skill checkboxes linked to Workspace progress.
- **Side-by-Side Career Comparison (`CompareView`)**
  - Compare 2 to 4 careers side by side across working schedule, remote feasibility, primary stressors, qualification barriers, live personal skill-gap coverage, advantages/disadvantages, and 4-currency compensation bands. Named comparisons can be saved to the Workspace.
- **Career Intelligence Workbench (`IntelligenceView`)**
  - **Salary Estimator (`POST /api/salary/estimate`):** Deterministic reference-table lookup multiplied by experience, geography tier, employer scale, and education modifiers across `USD`, `INR`, `EUR`, and `GBP`, surfacing an illustrative `±16%` dispersion band.
  - **5-Year Offer & Equity Calculator (`POST /api/compensation/compare`):** Compare up to 4 offers across base salary, target bonus %, Year-1 sign-on bonus, equity grant total, vesting years, cliff months, vesting cadence (`monthly`, `quarterly`, `annual`), benefits value, and retirement match %, separating guaranteed cash from probabilistic equity/bonus across Years 1–5.
  - **Skill Gap Diagnostics & Career Roadmap:** Live competency tracking against any target role plus an editable 6/12/24-month milestone planner.
- **AI Advisor, Document Analyzer & Deep Research (`AdvisorView`, `DocumentAnalyzerPanel`, `DeepResearchPanel`)**
  - **AI Advisor (`POST /api/advisor`):** Supports `Decision Brief` and `Negotiation Coach` modes, returning recommended paths, skill-gap roadmaps, interview preparation, negotiation levers, trade-offs, practical steps, unresolved questions, and uncertainty disclosures, with client-side **Save as PDF**.
  - **Document Intelligence (`POST /api/docs/analyze`, `POST /api/docs/ask`):** Accepts `.pdf`, `.docx`, `.xlsx`, and `.pptx` files up to `20 MB` (validated by extension and binary magic bytes), extracts structured key points and verification caveats, supports document-grounded follow-up Q&A, and exports **Save as PDF** summaries.
  - **Autonomous Deep Research (`POST /api/research`, `GET /api/research/:id`, `POST /api/research/:id/followup`):** Background web-grounded occupational research with status polling, extracted `http`/`https` citations, and follow-up queries.
- **Multimodal Semantic Matching (`SemanticMatchPanel`, `POST /api/match/search`)**
  - Encodes user text descriptions, portfolio/diagram images (`PNG`, `JPEG`, `WEBP`), and/or audio notes (`MP3`, `WAV`, `WEBM`, `OGG`, `MP4`) into normalized embedding vectors and ranks all 16 career profiles by cosine similarity paired with lexical skill signals and an explicit similarity-vs-eligibility disclaimer.
- **Personal Workspace (`WorkspaceView`)**
  - Browser `localStorage` persistence (`careerpilot_workspace_v2` with backup recovery `careerpilot_workspace_backup_v2`) storing profile preferences (`displayName`, `currentRole`, `yearsExperience`, `preferredCurrency`, `preferredDomains`, `workStyle` dimensions, `remotePreference`, `notes`), bookmarks, acquired skills, saved comparisons, offer configurations, and roadmap milestones, plus a single navbar light/dark theme toggle.
- **Trajectory 2D Simulation (`CareerGameView`)**
  - 60fps HTML5 Canvas simulation across 5 career sectors with Web Audio SFX, stability/focus mechanics, pause/summary overlays, keyboard shortcuts, and mobile touch controls.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Motion (`motion/react`), Lucide React |
| **Typography** | `@fontsource/dm-sans`, `@fontsource/ibm-plex-mono`, `Space Grotesk` |
| **Client PDF Export** | `jspdf` (loaded dynamically via `import('jspdf')` on demand) |
| **Backend Server** | Express 4, Node.js, `dotenv`, `tsx` |
| **AI SDK** | `@google/genai` (executed strictly server-side) |
| **Testing** | Node/TSX test runner (`tsx --test tests/*.test.ts`) |

---

## 4. Architecture Overview

```text
├── index.html                    # Entry HTML, SEO/OpenGraph/JSON-LD metadata, SVG favicon
├── metadata.json                 # Applet metadata & server-side Gemini capability declaration
├── .env.example                  # Documented environment variable template
├── public/
│   └── favicon.svg               # Matte sage-olive & warm sand-gold compass emblem
├── server.ts                     # Express server, security headers, origin guard, rate limiter, core API routes
├── server/
│   └── geminiServices.ts         # Gemini Files API, embeddings, semantic match, Deep Research (v1beta) routes
├── src/
│   ├── App.tsx                   # Route-level React.lazy + Suspense shell, MotionConfig, WorkspaceProvider
│   ├── index.css                 # Tailwind CSS v4 config, light/dark semantic tokens, typography & reduced-motion
│   ├── context/
│   │   └── WorkspaceContext.tsx  # Client state, localStorage schema recovery, theme sync
│   ├── data/
│   │   └── careers.ts            # 16 occupational dossiers, 9 domains, 5-tier evidence hierarchy
│   ├── lib/
│   │   ├── apiClient.ts          # Fetch client with AbortController timeout & safe error parsing
│   │   ├── cubeGeometry.ts       # Pure 3D cube projection, convex hull & orthogonal connector math
│   │   ├── engines.ts            # Deterministic salary estimator, 5-yr comp/vesting & skill-gap logic
│   │   ├── pdfExport.ts          # Dynamic jsPDF exporter for Decision Briefs & Document Analyses
│   │   ├── similarity.ts         # L2 normalization, cosine similarity, vector averaging & URL sanitization
│   │   └── validators.ts         # Input/payload schemas, magic-byte file validators, JSON recovery, state sanitizer
│   ├── components/               # TopBar, Footer, CareerCoreVisual, AI panels, accessible UI primitives
│   └── views/                    # Overview, Discover, CareerProfile, Compare, Intelligence, Advisor, Workspace, Game
└── tests/                        # Unit tests for engines, validators, similarity math & 3D cube geometry
```

### Security & Reliability Controls

- **Server-Only Secrets:** `GEMINI_API_KEY` is read strictly by `server.ts` and `server/geminiServices.ts`; static bundle verification confirms zero secret exposure in `dist/`.
- **Header & Origin Hardening:** Disables `x-powered-by`, sends `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`, and enforces same-origin / `APP_URL` host validation on mutating `/api` requests.
- **Rate Limiting & Timeouts:** Sliding-window rate limit (`30` requests/minute/IP on AI routes), `55s`–`90s` request timeouts, bounded transient retries (`maxAttempts = 3`), and clean error unwrapping (`429`/`503`/`504`) so raw JSON error payloads never reach the UI.
- **Code Splitting & Accessibility:** Secondary routes use `React.lazy`/`Suspense`; `jspdf` loads dynamically on export; keyboard navigation, skip link, `aria-current`, explicit labels, `Escape`-dismissible viewport-aware tooltips, and `prefers-reduced-motion` are supported.

---

## 5. AI Integrations & Billing Requirements

All AI endpoints proxy through Express using `@google/genai`:

| Feature & Endpoint | Model / Agent | API / Transport | Gemini API Key & Billing Requirement |
| --- | --- | --- | --- |
| **Multimodal Semantic Matching** (`POST /api/match/search`) | `gemini-embedding-2` | `ai.models.embedContent` (in-memory corpus vector cache) | **Free Tier supported** (subject to RPM/TPM limits); **billing-enabled key recommended** for frequent multimodal queries. |
| **AI Advisor & Negotiation Coach** (`POST /api/advisor`) | `gemini-4-hydrogen` | `ai.models.generateContent` (`application/json` + `responseSchema`) | **Free Tier supported** within rate limits; **billing-enabled key recommended** to avoid free-tier `429` limits and handle sustained demos. |
| **Document Analyzer & Q&A** (`POST /api/docs/analyze`, `POST /api/docs/ask`) | `gemini-4-hydrogen` | Inline base64 (`<= 6 MB`) or Gemini Files API (`<= 20 MB`, 30-min TTL cache) | **Free Tier supported** for small files within quota; **billing-enabled key recommended** for large files and multi-turn Q&A. |
| **Autonomous Deep Research** (`POST /api/research`, `GET /api/research/:id`, `POST /api/research/:id/followup`) | `deep-research-preview-04-2026` | `ai.interactions.create` / `get` (`apiVersion: 'v1beta'`, `background: true`) | **Requires a billing-enabled Gemini API key.** Free Tier keys carry `0` input-token quota for Deep Research agents and return HTTP `429`. |

> **Zero-Key Functionality:** The Occupational Directory, Career Profiles, Side-by-Side Comparison, Salary Estimator, 5-Year Compensation & Vesting Calculator, Skill Gap Analysis, Personal Workspace, Career Game, and PDF Exports work completely **without** a Gemini API key.

---

## 6. Salary Benchmarks & Evidence Methodology

**Important Disclosure — Illustrative Reference Data Only:**

CareerPilot AI classifies every quantitative claim using an explicit 5-tier **Evidence Hierarchy** (`src/data/careers.ts`):

- **Tier 1–2 (Verified Public Taxonomy & Regulatory Context):** Qualitative role descriptions, core skill structures, and educational/licensure requirements cross-referenced against public occupational taxonomies (`U.S. Bureau of Labor Statistics Occupational Outlook Handbook` and `O*NET`).
- **Tier 5 (`unverified_reference` — Illustrative Reference Baselines):** **All built-in regional salary tables (`USD`, `INR`, `EUR`, `GBP`) and the deterministic Salary Estimator baselines are illustrative reference figures, NOT verified real-time salary feeds, live employer payroll disclosures, or purchasing-power-parity (PPP) conversions.**
  - The Salary Estimator applies transparent deterministic multipliers (years of experience, location tier, company stage, and education) to Tier 5 midpoints and displays a `±16%` heuristic dispersion band—not an empirical statistical confidence interval or trained ML prediction.
  - In the 5-Year Compensation Calculator, comparing offers denominated in different currencies triggers an explicit cross-currency warning instead of guessing exchange rates.

Always verify live compensation bands against current local disclosures, employer pay-transparency filings, and official labor statistics before making financial decisions.

---

## 7. Installation & Environment Setup

### Prerequisites

- **Node.js v22.18+** (tested on **v22.23.5**, required for running `npm start` via native TypeScript execution `node server.ts`)
- **npm v10+**
- Optional (for AI features): A Google Gemini API key from Google AI Studio (billing-enabled key required for Deep Research)

### Setup Steps

```bash
# 1. Clone the repository and install dependencies
npm install

# 2. Create your local environment file from the template
cp .env.example .env

# 3. Edit .env and set your server-side Gemini API key
# GEMINI_API_KEY="your_actual_gemini_api_key"
```

### Environment Variables

| Variable | Defined In | Required | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | `.env.example` | Required for AI routes | Server-side API key used exclusively by Express (`server.ts` / `server/geminiServices.ts`). Never prefix with `VITE_`. |
| `APP_URL` | `.env.example` | Optional (injected in Cloud Run / AI Studio) | Allowed deployment origin for same-origin API host checks. |
| `PORT` | Runtime env | Optional (default `3000`) | HTTP port bound by the Express + Vite server. |
| `NODE_ENV` | Runtime env | Optional (`production` for `npm start`) | When set to `production`, serves compiled static files from `dist/` instead of Vite dev middleware. |

### Run Commands

```bash
# Full-stack development server (Express API + Vite middleware on port 3000)
npm run dev

# Build production client bundle into dist/
npm run build

# Start production Express server (serves dist/ + /api routes; set NODE_ENV=production)
NODE_ENV=production npm start

# Static type-check across frontend, server, and tests
npm run lint

# Automated unit test suite
npm test

# Clean build artifacts
npm run clean
```

---

## 8. Development & Verification Results

### Automated Checks (Latest Verification Pass)

| Check | Command | Result | Scope |
| --- | --- | --- | --- |
| **TypeScript Check** | `npm run lint` (`tsc --noEmit`) | **Passed** (`0` errors) | Frontend, Express backend, shared validators, and test suite |
| **Unit Test Suite** | `npm test` (`tsx --test tests/*.test.ts`) | **27/27 Passed** (`0` failed) | Deterministic salary/vesting engines, magic-byte & schema validators, workspace recovery, upstream error unwrapping, similarity math, 3D geometry |
| **Production Build** | `npm run build` (`vite build`) | **Passed** (`1.64s`) | Route-split SPA chunks + dynamic `jspdf` bundle; verified `0` leaked secrets in `dist/` |

### Live Integration Verification Summary

- **Verified End-to-End (`200 OK`):** `/`, `/favicon.svg`, `/api/health`, `/api/metadata`, `/api/salary/estimate` (`USD`, `INR`, `EUR`, `GBP` + `400` validation), `/api/compensation/compare` (`GBP` + `400` validation), `/api/match/search` (`gemini-embedding-2` live 3072-dim embeddings across all 16 careers + `400` spoofed-image rejection), and `/api/docs/analyze` (`gemini-4-hydrogen` live extraction on valid PDF + `400` spoofed-PDF rejection).
- **Upstream Quota / Capacity Observed During Free-Tier QA:** `/api/research` (`v1beta` Interactions API) returned clean `429` due to `0` free-tier token quota on `deep-research-preview-04-2026`; `/api/advisor` and `/api/docs/ask` validated inputs (`400`) and handled temporary `503 UNAVAILABLE` / `429` quota limits gracefully without crashing or exposing raw JSON errors.

---

## 9. Screenshots

All six application screenshots are stored in `docs/screenshots/`:

1. **Overview Hero & Evidence Section** (`docs/screenshots/01-overview-hero.png`)
   ![Overview Hero & Evidence Section](docs/screenshots/01-overview-hero.png)
2. **Interactive 3D Career Core Sandbox** (`docs/screenshots/02-overview-career-core-sandbox.png`)
   ![Interactive 3D Career Core Sandbox](docs/screenshots/02-overview-career-core-sandbox.png)
3. **Occupational Directory — Discover Careers** (`docs/screenshots/03-discover-careers-directory.png`)
   ![Occupational Directory — Discover Careers](docs/screenshots/03-discover-careers-directory.png)
4. **Side-by-Side Comparison Matrix** (`docs/screenshots/04-compare-careers-matrix.png`)
   ![Side-by-Side Comparison Matrix](docs/screenshots/04-compare-careers-matrix.png)
5. **Career & Compensation Intelligence — Salary Estimator** (`docs/screenshots/05-intelligence-salary-estimator.png`)
   ![Career & Compensation Intelligence — Salary Estimator](docs/screenshots/05-intelligence-salary-estimator.png)
6. **AI Career & Negotiation Advisor — Document Analyzer** (`docs/screenshots/06-ai-advisor-document-analyzer.png`)
   ![AI Career & Negotiation Advisor — Document Analyzer](docs/screenshots/06-ai-advisor-document-analyzer.png)

---

## 10. Known Limitations & Roadmap

### Known Limitations

- **Illustrative Compensation Baselines:** Regional salary bands are Tier 5 curated reference baselines (`unverified_reference`), not live employer payroll feeds or verified market percentiles.
- **Billing Requirement for Full AI Capabilities:** `deep-research-preview-04-2026` requires a billing-enabled `GEMINI_API_KEY`; free-tier keys may also hit rate limits (`429`) or transient high-demand capacity errors (`503`) on `gemini-4-hydrogen`.
- **Browser-Local Workspace State:** Workspace profiles, bookmarks, skill toggles, saved comparisons, and offer snapshots are stored in `localStorage` (`careerpilot_workspace_v2`) rather than a multi-user backend database.
- **Ephemeral Document Q&A Sessions:** Follow-up Q&A document references live in an in-memory TTL cache (30 minutes, max 10 documents) and clear on server restart.
- **Responsive QA Scope:** Desktop application views are shown in `docs/screenshots/`; `1024px` tablet and `390px` mobile layouts were audited across JSX/CSS rules without an automated headless browser runner in the build container.

### Future Roadmap

- Optional server-backed user authentication and persistent multi-device workspace sync.
- Live regional statistical connectors (e.g., BLS OEWS / Eurostat series) to replace Tier 5 salary baselines with empirical distributions where available.
- Expanded career dossier catalog and downloadable PDF exports for Side-by-Side Comparison and 5-Year Offer Comparison tables.
