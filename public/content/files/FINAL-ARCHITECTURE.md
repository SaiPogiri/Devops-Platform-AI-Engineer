# Final Architecture — DevOps, Cloud & Platform Engineering Learning University

## 1. Static GitHub Pages Architecture

```mermaid
flowchart LR
    MD[interview-preparation/**/*.md<br/>+ Root Governance Docs] --> IDX[scripts/generate-content-index.mjs<br/>Build-Time Indexer]
    IDX --> M[public/content/manifest.json<br/>Modules, Levels L0–L6, Headings, Read Time]
    IDX --> S[public/content/search-index.json<br/>Client-Side Full-Text Index]
    IDX --> F[public/content/files/*.md<br/>Lazy Offline-Cacheable Notes]
    M --> SPA[React 19 + Vite 7 SPA<br/>Hash Routing #/route]
    S --> SPA
    F --> SPA
    SPA --> LS[(localStorage Progress Adapter<br/>Export / Import JSON)]
    SPA --> SW[PWA Service Worker<br/>Offline Reading]
```

## 2. Adding a New Lesson (Zero Frontend Edits Required)
1. Drop a `.md` file inside any folder under `interview-preparation/` (e.g., `level-0-it-fundamentals/`, `04-kubernetes-and-containers/`).
2. Run `npm run index:content` (also runs automatically inside `npm run dev` and `npm run build`).
3. The indexer auto-extracts title, headings (TOC), word count, estimated minutes, URLs, cost warnings, `[VERIFY WITH USER]` flags, level (`L0`–`L6`), and search index entries.

## 3. Data Structures
- **`src/portal/types.ts`:** `DocEntry` (includes `level`, `moduleId`, `docType`), `ModuleEntry` (includes `level`), `PortalRoute` (12 top-level destinations + legacy aliases), `UserProgress` (preserves v1 key `devops-prep-portal-progress-v1` and adds `quizScores` & `learnerTrack`).
- **`src/data/universityCatalog.ts`:** Structured Learning Levels (L0–L6), 15 Career Paths, Progressive Beginner→Expert Projects, Interactive Quiz Bank (linked to lessons!), Global Country Career Hub (13 countries + official visa links), and Verified Open-Source Library metadata.
- **`src/portal/components/InteractiveVisualizers.tsx`:** Pure React interactive learning labs (Request Flow / OSI Explorer, VM vs Container / Docker Layers, GitOps Reconciliation Stepper).
