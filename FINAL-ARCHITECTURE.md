# Final Architecture — Cloud & DevOps University

Last reconciled: **2026-12-29** · Aligned with `curriculum-manifest.json` **v3.0.0** and [`PHASE-1-ENGINEERING-AUDIT.md`](./PHASE-1-ENGINEERING-AUDIT.md).

## 1. Static GitHub Pages Architecture

```mermaid
flowchart LR
    MD[interview-preparation/**/*.md<br/>+ Root Governance Docs] --> IDX[scripts/generate-content-index.mjs<br/>Build-Time Indexer v3.0.0]
    IDX --> M[curriculum-manifest.json &<br/>public/content/manifest.json]
    IDX --> S[public/content/search-index.json<br/>Client-Side Full-Text Index]
    IDX --> F[public/content/files/*.md<br/>Lazy Offline-Cacheable Notes]
    IDX --> SN[study-notes/<br/>Standalone Reading Folder]
    IDX --> CS[CONTENT-STATUS.md<br/>Auto-Generated Tracker]
    M --> SPA[React 19 + Vite 7 SPA<br/>Hash Routing #/route]
    S --> SPA
    F --> SPA
    SPA --> LS[(localStorage Adapter<br/>devops-prep-portal-progress-v1)]
    SPA --> SW[PWA Service Worker<br/>Offline Reading]
```

## 2. Adding a New Lesson
1. Add a `.md` file inside any module folder under `interview-preparation/`.
2. Run `npm run index:content` (also runs automatically during `npm run build`).
3. The indexer classifies the document into one of 6 categories (`Complete educational course`, `Substantive technical guide`, `Short reference note`, `Configuration example`, `Lab`, `Placeholder or incomplete content`), extracts prerequisites, lab status, technical validation status, headings, official references, and regenerates `curriculum-manifest.json`, `CONTENT-STATUS.md`, `search-index.json`, and `study-notes/`.

## 3. Verified Code Data Structures
- **`src/portal/types.ts`:** `PortalRoute` (**14** primary sidebar routes + `settings`, `resume`, and 4 legacy aliases `dashboard`, `learn`, `practice`, `revision`), `DocEntry` (v3.0.0 classification & validation metadata), `ModuleEntry`, `ContentManifest`, `UserProgress` (preserves `devops-prep-portal-progress-v1`).
- **`src/data/universityCatalog.ts`:** `LEARNING_LEVELS` (L0–L6), `CAREER_TRACKS` (**6** tracks — previously misstated as 15), `PROGRESSIVE_PROJECTS` (**4** tiers), `QUIZ_BANK` (**22** questions), `GLOBAL_MARKETS` (**13** countries), `OPEN_SOURCE_LIBRARY` (**7** repos), `OFFICIAL_PORTALS` (**8** links).
- **`src/data/interviewQuestions.ts`:** `SIMULATOR_QUESTIONS` (**16** scenarios spanning `Beginner (L0–L2)`, `4–5 yrs`, `Senior`, `Lead`, `Architect`).
- **`src/portal/components/InteractiveVisualizers.tsx`:** Pure React browser visualizers (Request/OSI Explorer, Docker Layer Cache, GitOps Loop).
