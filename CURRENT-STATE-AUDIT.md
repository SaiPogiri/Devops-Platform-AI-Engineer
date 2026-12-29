# Current State Audit — DevOps, Cloud & Platform Engineering Learning University

Last audited: **2026-12-29**

## 1. Repository & Hosting Stack
- **Frontend Framework:** React 19 + TypeScript + Vite 7 + Tailwind CSS v4 (`@custom-variant dark (&:where(.dark, .dark *));`)
- **Routing:** Client-side hash routing (`#/<route>/<param>`) — safe for GitHub Pages project URLs without 404 refresh errors.
- **Content Engine:** Build-time indexer (`scripts/generate-content-index.mjs`) reads root governance docs + `interview-preparation/**/*.md` into `public/content/manifest.json`, `public/content/search-index.json`, and lazy-fetched `public/content/files/*.md`.
- **Rendering:** `react-markdown`, `remark-gfm`, `highlight.js`, and lazy-loaded `mermaid` diagrams.
- **Offline / PWA:** `vite-plugin-pwa` with real PNG icons (`192`, `512`, `maskable 512`, `apple-touch-icon`).
- **Persistence:** Client-only `localStorage` via abstracted `ProgressStorageAdapter` (`src/portal/storage.ts`) with JSON export/import/reset.
- **Deployment:** `.github/workflows/deploy-pages.yml` (fixed in this session so missing `package-lock.json` on this `bun.lock` repo no longer breaks `actions/setup-node@v4`).

## 2. Existing Content Inventory (Pre-University Transformation)
- **Total Indexed Markdown Docs:** 36 docs across 17/26 module definitions.
- **Strong Senior Content Present:** DevSecOps supply chain (`08-devsecops-and-security/`), Azure APIM AI Gateway (`10-api-management-and-microservices/`), Terraform AKS pack (`05-infrastructure-as-code/`), Jenkins + Shared Lib (`06-cicd-engineering/`), Kubernetes FastAPI AI Agent (`04-kubernetes-and-containers/`), Argo CD GitOps (`07-gitops-and-argocd/`), Linux/Windows triage (`01-linux-and-os/`), Bash/PowerShell/Python scripts (`12-programming-and-automation/`), HIPAA AI Platform Architecture (`15-system-design-and-architecture/`), Wipro Deep Dive + War Story Flashcards (`17-wipro-project-deep-dive/`), Personal Projects (`18-personal-projects/`), 3 Starter Labs (`labs/`), Cheat Sheets, and Glossary.

## 3. Core Gaps Identified
1. **Zero-IT Beginner Onboarding Missing:** No Level 0 (computers, OS, servers, client-server, APIs, databases, cloud, SDLC) or Level 1 foundational lessons (Git/GitHub, JSON/YAML/SQL, HTTP/DNS/TCP/IP/SSH from scratch).
2. **Course Experience Missing:** Notes existed as flat module lists rather than structured numbered courses with learning outcomes, prerequisites, interactive knowledge checks, visualizers, and sequential course sidebars.
3. **Interactive Learning Missing:** No hands-on interactive request-flow / OSI visualizers, container-vs-VM explorers, or attempt-before-reveal quiz engine.
4. **Open-Source Provenance Missing:** No formal `OPEN-SOURCE-RESOURCES.md`, `THIRD-PARTY-LICENSES.md`, or `CONTENT-PROVENANCE.md` auditing external GitHub learning repos and licenses.
5. **Navigation Framing:** Previously felt like Sai's personal interview prep dashboard rather than a universal beginner-to-expert Learning University (with Sai's experienced-engineer path as an optional dedicated track!).

## 4. What Must Be Preserved
- All 36 existing Markdown notes, executable configs (`.tf`, `.xml`, `.yml`, `.yaml`, `.groovy`, `.sh`, `.ps1`, `.py`), and resume asset (`/public/assets/aistudio/Sai_Pogiri_DevOps_Resume_31e6089a.pdf`).
- Dark/light theme toggle, `⌘K` global search, Mermaid rendering, code copy buttons, PWA offline caching, mobile-fit/browser-fit hardening, and `localStorage` compatibility (`devops-prep-portal-progress-v1`).
- Truthfulness rules: zero fake progress percentages, zero dummy lessons, zero fabricated Wipro metrics.
