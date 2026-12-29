# Current State Audit — Cloud & DevOps University (Reconciled Baseline)

> **Historical Snapshot Notice:** The previous version of this file reflected an early pre-transformation count (`36 docs across 17/26 modules`). It has been reconciled below against the live repository and `curriculum-manifest.json` **v3.0.0**.
> **Authoritative Details:** See **[`PHASE-1-ENGINEERING-AUDIT.md`](./PHASE-1-ENGINEERING-AUDIT.md)** and auto-generated **[`CONTENT-STATUS.md`](./CONTENT-STATUS.md)**.

Last reconciled: **2026-12-29**

## 1. Repository & Hosting Stack (Verified from Source)
- **Frontend:** React 19 + TypeScript + Vite 7 + Tailwind CSS v4 (`@custom-variant dark (&:where(.dark, .dark *));`)
- **Routing:** Hash routing (`#/<route>/<param>`) in `src/portal/router.ts` — **14** primary sidebar routes (`home`, `start`, `roadmap`, `courses`, `troubleshooting`, `policy`, `scenarios`, `labs`, `interview`, `system-design`, `technologies`, `projects`, `resources`, `progress`) + `settings`, `resume`, and 4 legacy aliases (`dashboard`, `learn`, `practice`, `revision`).
- **Content Engine:** `scripts/generate-content-index.mjs` emits `curriculum-manifest.json` (v3.0.0), `public/content/manifest.json`, `public/content/search-index.json`, `public/content/files/*.md`, auto-generated `CONTENT-STATUS.md`, and standalone `study-notes/`.
- **Rendering:** `react-markdown`, `remark-gfm`, `highlight.js/lib/core` (`bash`, `yaml`, `json`, `py`, `ts`, `js`, `hcl`/`rego`, `dockerfile`, `sql`, `xml`, `groovy`, `powershell`), lazy-loaded `mermaid`, and in-SPA relative `.md` link routing.
- **Persistence:** Client-only `localStorage` (`devops-prep-portal-progress-v1`) with validated JSON import/export and inline reset.
- **PWA & Hosting:** `vite-plugin-pwa` with PNG icons (`192`, `512`, `maskable 512`, `apple-touch-icon`), `VITE_BASE_PATH` GitHub Pages build support, and `.github/workflows/deploy-pages.yml` handling `bun.lock` repo without `cache: npm`.

## 2. Verified Current Inventory (`curriculum-manifest.json` v3.0.0 — Post-Phase 3)
- **Modules with files:** `31 / 31` (**0** modules claimed production-validated)
- **Indexed Markdown docs:** `95` (**78** learning docs + **17** governance/audit docs)
- **Executable config & script files:** `24` (all `Needs Hands-On Validation`)
- **Interactive practice:** `32` simulator scenarios (`Beginner (L0–L2)` through `Architect`) + `46` quizzes (`L0–L6`) + `6` timed mock interview tracks + `10` Spot-the-Bug code-review drills + private `ResumePrepWorksheet`
- **Content Classification:** `16` Complete educational courses · `28` Substantive technical guides · `35` Short reference notes (incl. 17 governance/audit docs) · `24` Configuration examples · `10` Labs · `6` Placeholder or incomplete docs (`[VERIFY WITH USER]` owner-review items only)
- **Learning Quality Breakdown (`78` docs):** `28` Complete · `23` Partial · `0` Planned · `6` Needs Review · `21` Needs Hands-On Validation

## 3. Completed in Phase 2 & Phase 3 & Remaining Manual Items
- **Completed in Phase 2:** All 3 `<150w` stubs expanded; exercises & official refs added to `16`, `22.1`, `22.4`, `22.5`, `23.4`, `24.1`, `24.2`; Labs `08–09` + Policy deep dives `23.5–23.6` + 2 companion configs; 8 core L1–L6 overview READMEs expanded; PWA precaching for `manifest.json` & `search-index.json`; keyboard focus trap in `GlobalSearchModal.tsx`.
- **Completed in Phase 3:** Added **Zero-Downtime Migrations** (`Keycloak v14→RHBK 26`, `Kafka→KRaft`, `Redis→Azure Cache`, `Java 8→21/Tomcat 10`, `Windows→Linux AKS`), **Jenkins Shared Libraries & Quality Gates**, **5 expanded core guides** (`02-networking`, `03-azure-cloud`, `docker-from-zero`, `defender-for-containers`, `hipaa-ai-platform-azure`), **2026 Tech Pack** (`Gateway API & Cilium/eBPF`, `KEDA` + YAML, `vLLM/MCP Security/LLMOps`, `Crossplane/Backstage/FinOps`, `EKS & GKE Deep Dive`), doubled Q&As (`16→32`) & quizzes (`22→46`), and added **Timed Mock Interview Mode**, **10 Spot-the-Bug drills**, and the **Private Resume Fact Sheet** inside `PracticeView.tsx`.
- **Remaining Manual / Personal Items:**
  1. Resolve `[VERIFY WITH USER]` placeholders in `00-start-here/` (4 docs) and `17-wipro-project-deep-dive/` (2 docs) whenever you choose to confirm personal metrics.
  2. Execute sandbox validation on the 24 config/script files and 10 lab guides in a local `kind`/Docker/Terraform environment.
  3. Runtime-test the live SPA in desktop & Android mobile browsers (offline cold-load, PWA install, Mermaid, modals, mobile PDF preview).
  4. Optionally expand remaining `Short reference note` L0/L1/specialty guides (`level-0/02–03`, `level-1/01–03`, `defender-for-containers-and-runtime.md`).
