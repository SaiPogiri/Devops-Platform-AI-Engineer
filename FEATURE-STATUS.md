# Portal Feature Status (Evidence-Based Verification Matrix)

Last reconciled: **2026-12-29** · Aligned with [`PHASE-1-ENGINEERING-AUDIT.md`](./PHASE-1-ENGINEERING-AUDIT.md) and `curriculum-manifest.json` **v3.0.0**.

> **Verification Legend:**
> - **Build-Tested:** Executed cleanly via `npm run build` / `tsc --noEmit` / `npm run index:content` in this environment.
> - **Code-Verified (Not Runtime-Tested):** Confirmed by reading actual source code; **not** exercised in a live browser session during Phase 1 audit.
> - **Needs Sandbox Validation:** Contains YAML/HCL/Rego/XML/scripts not yet executed against a live cluster/cloud account.

| Feature Area | Honest Status | Source Evidence & Known Limitations |
| :--- | :--- | :--- |
| **Authoritative Curriculum Manifest (`v3.0.0`)** | Build-Tested | `scripts/generate-content-index.mjs` → `curriculum-manifest.json` & `public/content/manifest.json` (31 modules, **78 learning + 17 governance docs**, **24 configs**, **32 Q&As**, **46 quizzes**, 6-class taxonomy, prerequisites, lab & validation statuses) |
| **Standalone Reading Folder (`study-notes/`)** | Build-Tested | Auto-generated; 0 broken links across `study-notes/README.md` verified by script |
| **Static GitHub Pages Hosting & Subpath Build** | Build-Tested | `VITE_BASE_PATH="/Devops-Platform-AI-Engineer/" npm run build` succeeds; `src/portal/router.ts` uses hash routing (`#/route`) |
| **GitHub Actions CI Workflow** | Code-Verified (Not Push-Tested) | `.github/workflows/deploy-pages.yml` handles `bun.lock` repo without `cache: npm` |
| **14-Destination Navigation & Smoked-Glass UI** | Code-Verified (Not Runtime-Tested) | `src/App.tsx` renders 14 primary sidebar items + `Settings` + `Author CV` + 4 legacy aliases; dark default `#06090F` / light `#EEF2F5` |
| **Study Notes Reader (`LearnView` + `RichMarkdownViewer`)** | Code-Verified (Not Runtime-Tested) | `react-markdown`, `remark-gfm`, `highlight.js` (`bash`, `yaml`, `json`, `py`, `ts`, `js`, `hcl`, `rego`, `dockerfile`, `sql`, `xml`, `groovy`, `powershell`), lazy Mermaid, TOC, copy, bookmark, complete, notes, in-note search, relative `.md` SPA routing |
| **Global Search (`⌘K` — `GlobalSearchModal.tsx`)** | Code-Verified (**Fixed in Phase 1 & 2**) | Searches docs, headings, commands (4K), URLs & 16 scenarios; includes `governance` filter. **Phase 1:** `Beginner (L0–L2)` maps to `'Beginner'`. **Phase 2:** added keyboard `Tab`/`Shift+Tab` focus trap and focus restoration on close. |
| **Interview Practice, Mock Rounds, Bug Drills & Worksheet (`PracticeView.tsx`)** | Code-Verified (Not Runtime-Tested) | **32** scenarios (`Beginner (L0–L2)` → `Architect`), **46** L0–L6 quizzes, **6** timed Mock Interview round tracks (`MockInterviewPanel.tsx`), **10** clickable Spot-the-Bug code-review drills (`SpotTheBugPanel.tsx`), and private local **Resume Fact Sheet** (`ResumePrepWorksheet.tsx`) |
| **Interactive Visualizers (`InteractiveVisualizers.tsx`)** | Code-Verified (Not Runtime-Tested) | Request/OSI tracer, Docker layer cache simulator, GitOps loop inside `LabsView.tsx` |
| **Practical Labs Directory (`LabsView.tsx`)** | Needs Sandbox Validation | **9 labs in `labs/`** (`01`–`09`) + 1 lab playbook (`22-08`) + **24 companion configs**; none executed against a live cluster yet |
| **Progress View (`ProgressView.tsx`)** | Code-Verified (**Fixed in Phase 1**) | Denominator counts **learning docs only** (**`78`**), excluding 17 audit/governance files |
| **Revision Center (`RevisionView.tsx`)** | Code-Verified (Not Runtime-Tested) | Mounted inside **My Progress → Revision & Bookmarks** tab (`App.tsx`) |
| **Local Progress Storage & JSON Import/Export** | Code-Verified (Not Runtime-Tested) | Preserves key `devops-prep-portal-progress-v1`; `parseImportedProgress()` rejects arrays/non-objects/unknown JSON; `dailyGoalMinutes` shown on `HomeView` |
| **PWA & Offline Support (`vite.config.ts`)** | Build-Tested (Not Offline-Tested) | `vite-plugin-pwa` builds `dist/sw.js` and **Phase 2 precaches `content/manifest.json` + `content/search-index.json`**. Markdown notes are runtime-cached (`StaleWhileRevalidate`). `navigateFallback` uses `index.html`. Live offline cold-load still needs real-browser testing. |
| **Projects & Resume Views** | Code-Verified (Not Runtime-Tested) | Wipro case study separated from AI-assisted prototypes (`Spotin`, `Vochr`, `AquaV`). Mobile `<object>` PDF preview may require Open/Download buttons |
| **Orphaned Legacy Files (Preserved)** | Preserved / Unlinked | `src/portal/views/DashboardView.tsx`, legacy `src/components/*`, and `src/data/kbCatalog.ts` remain on disk unreferenced by `src/App.tsx` |
| **Cloud Sync / Auth / AI Mock Evaluation** | Planned / Out of Scope | Intentionally zero paid backend |
