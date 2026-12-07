# CareerPilot AI — Frontend Architecture & Design System

## 1. Visual & Structural Principles
CareerPilot AI is an evidence-backed career intelligence and decision platform built on React 19, TypeScript, Tailwind CSS v4, and an Express API server.

### Typography
Fonts are bundled locally via `@fontsource/dm-sans` and `@fontsource/ibm-plex-mono` in `src/main.tsx` alongside `Space Grotesk` display styling in `src/index.css`:
- **Display (`--cp-font-display`)**: `Space Grotesk` / `DM Sans` — Headings and section lockups.
- **Primary (`--cp-font-body`)**: `DM Sans` — Body (`400`), Navigation & labels (`500`), Subheadings (`600`), Main headings (`700`).
- **Technical Labels & Numerical Data (`--cp-font-mono`, `.font-mono-tabular`)**: `IBM Plex Mono` with `tabular-nums` for vertical alignment across salary bands, 5-year compensation schedules, and factor multipliers.

### Dual-Theme Color Tokens (`src/index.css`) & Shared Primitives (`src/components/ui.tsx`)
- **Light Theme (`:root`)**: Main canvas `#F5F6EF`, Card surface `#FCFDF8`, Primary text `#20271B`, Secondary text `#485240`, Border `#DCE2D2`, Olive accent `#647F2D`, Soft olive `#E5EFD5`, Hover accent `#526B23`.
- **Dark Theme (`.dark`)**: Main canvas `#10120F`, Card surface `#171A16`, Primary text `#FFFFFF`, Secondary text `#C9D1C3`, Border `#34382E`, Olive accent `#C9ED72`, Soft olive `#25341B`, Hover accent `#D9F59A`.
- **Shared Editorial Components (`src/components/ui.tsx`)**: Standardized `Button`, `SurfaceCard`, `PageHeader`, `FieldLabel`, `TextInput`, `TextArea`, `SelectField`, `SegmentedTabs`, `FeedbackBanner`, `EmptyState`, `LoadingSkeleton`, and `InfoTooltip`.

## 2. Information Architecture
- **Top Bar (`src/components/TopBar.tsx`)**: Three-zone single-row header with skip-to-content link, `CareerPilot AI` wordmark, 5 navigation links (`Overview`, `Discover`, `Compare`, `Intelligence`, `AI Advisor` with `aria-current="page"`), single global light/dark theme toggle, and `Workspace` button.
- **Code Splitting (`src/App.tsx`, `src/lib/pdfExport.ts`)**: `OverviewView` loads eagerly while secondary views load on demand via `React.lazy` + `Suspense`; `jspdf` is dynamically imported only when exporting PDFs.
- **Overview (`src/views/OverviewView.tsx`)**: Editorial introduction with hero lockup, interactive 3D Career Core (`CareerCoreVisual.tsx`), Live Dossier Preview, and 6-card Platform Directory.
- **Discover (`src/views/DiscoverView.tsx`) & Career Profile (`src/views/CareerProfileView.tsx`)**: Filterable occupational directory across 16 profiles and 9 domains (`USD`/`INR`/`EUR`/`GBP`), multimodal Semantic Match (`SemanticMatchPanel.tsx`), and 11-section career dossiers with interactive skill toggles, sticky comparison tables, and source citations.
- **Compare (`src/views/CompareView.tsx`)**: Side-by-side matrix for 2–4 careers across all 4 supported currencies (`USD`/`INR`/`EUR`/`GBP`), live skill-gap comparison, mobile stacked comparison cards, and workspace persistence.
- **Intelligence (`src/views/IntelligenceView.tsx`)**: Unified workbench housing the deterministic Salary Estimator, 5-Year Offer & Equity Vesting Calculator, Skill Gap Analyzer, and customizable Career Roadmap.
- **AI Advisor (`src/views/AdvisorView.tsx`)**: Server-backed Gemini Decision Brief with PDF export (`/api/advisor`), Document Analyzer with PDF export (`DocumentAnalyzerPanel.tsx` -> `/api/docs/*`), and Deep Research agent (`DeepResearchPanel.tsx` -> `/api/research/*`).
- **Workspace (`src/views/WorkspaceView.tsx`)**: Local-storage-backed personal profile, dimension-aligned recommendations, safe two-step reset confirmation, and zero-fabricated-stats progress tracking.
- **Trajectory Game (`src/views/CareerGameView.tsx`)**: Full-viewport interactive 2D signal-navigation simulation across five sectors.

