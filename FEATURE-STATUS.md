# Portal Feature Status

Last updated: **2026-12-29**

| Feature Area | Status | Notes |
| :--- | :--- | :--- |
| **Static GitHub Pages Hosting & Base Path** | Implemented & Build-Tested | Configured via `VITE_BASE_PATH` + hash routing (`#/route`) to prevent refresh 404s |
| **GitHub Actions Deployment Workflow** | Implemented | `.github/workflows/deploy-pages.yml` using official Pages actions & least-privilege permissions |
| **Dark Mode Default + Light Mode Toggle** | Implemented & Build-Tested | Uses Tailwind v4 `@custom-variant dark` with synced `theme-color` meta tag |
| **Main Dashboard (Real Activity Only)** | Implemented & Build-Tested | Completed/in-progress/pending counts, streak, daily goal, continue learning, recent notes, bookmarked questions, readiness average |
| **Dynamic Module Catalog (26 Categories)** | Implemented & Build-Tested | Generated at build time by `scripts/generate-content-index.mjs`; planned modules honestly flagged |
| **Study Notes Reader** | Implemented & Build-Tested | `react-markdown` + `remark-gfm`, `highlight.js` syntax highlighting, copy buttons, lazy-loaded `mermaid` live diagrams, TOC, reading progress bar, prev/next, related topics, official links, bookmark, complete, personal revision notes, in-note search |
| **Global Search (`⌘K` / Button)** | Implemented & Build-Tested | Zero-API client-side search across notes, headings, commands, URLs, and simulator questions with safe term highlighting & filters |
| **Interview Practice Center** | Implemented & Build-Tested | Round presets, topic/seniority filters, random question, 3-min timer, bookmarks, structured answers, 5-dimension honest self-evaluation rubric |
| **Practical Labs Directory** | Implemented & Build-Tested | 3 starter labs (`kind` K8s debug, Terraform AKS with cost warning, local OTel/Prom/Grafana) + per-lab status tracking |
| **Project Deep Dive & My Resume** | Implemented & Build-Tested | Commercial Wipro platform strictly separated from AI-assisted prototypes (`Spotin`, `Vochr`, `AquaV`); embedded resume PDF using base-path-safe URL |
| **Revision Center** | Implemented & Build-Tested | Weak questions (<3.5/5), bookmarked questions, flashcard reveal mode, cheat sheets, glossary, saved notes |
| **Local Progress Storage & Backup** | Implemented & Build-Tested | Abstracted `ProgressStorageAdapter` ready for future cloud sync; JSON export, validated import, inline reset confirmation |
| **PWA & Offline Support** | Implemented & Build-Tested | `vite-plugin-pwa`, real generated PNG icons (`192`, `512`, `maskable 512`, `180`), SVG icon, `offline.html`, Workbox runtime caching, `PWAInstallButton` & `OfflineIndicator` |
| **Remaining KB Modules (`01–03`, `05–14`, `19–21`)** | Pending | Clearly displayed as `Planned` — queued for incremental content batches |
| **Cloud Sync / Auth / AI Mock Evaluation** | Future Ready | Storage adapter decoupled cleanly; intentionally no paid backend added now |
