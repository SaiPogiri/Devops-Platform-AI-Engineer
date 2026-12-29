# Phase 1 Engineering Audit — DevOps Learning University

**Audit Date:** 2026-12-29  
**Scope:** Full source-code, Markdown-content, manifest, Kubernetes memory-leak troubleshooting, and policy-engineering baseline audit.  
**Manifest Schema:** `curriculum-manifest.json` **v3.0.0** (`sourceOfTruth: scripts/generate-content-index.mjs`).  
**Honesty Standard:** Zero fabricated runtime test results, zero inflated completion claims. No module is marked complete because a `README.md` or config file exists.

---

## 1. Executive Summary (Verified Baseline)

| Metric | Verified Count | Notes |
| :--- | ---: | :--- |
| **Modules populated with files** | **31 / 31** | **0** modules falsely claimed production-validated |
| **Total Markdown documents** | **84** | **67 learning docs** + **17 governance/audit docs** (separated so governance never inflates course completion!) |
| **Executable config & script files** | **21** | All classified `Configuration example` & `Needs Hands-On Validation` |
| **Interactive interview scenarios** | **16** | Spanning `Beginner (L0–L2)` (2), `4–5 yrs` (2), `Senior` (7), `Lead` (2), `Architect` (3) |
| **Knowledge-check quizzes** | **22** | Spanning L0–L6 (`src/data/universityCatalog.ts`) |
| **Complete educational courses** | **6** | **4** meet full criteria (`22.2`, `22.3`, `22.6`, `22.7`); **2** meet full depth/structure criteria but need sandbox validation (`08-devsecops/README`, `23.1`) |
| **Substantive technical guides** | **15** | `>=500` words, real depth, missing one or more course elements (exercises, URLs, or validation) |
| **Short reference notes** | **46** | Includes 17 governance/audit docs, cheat sheets, glossary, and 27 concise 150–499w guides |
| **Labs** | **8** | `labs/01–07` + `22-production-troubleshooting-university/08-prometheus-grafana-memory-leak-lab.md` |
| **Placeholder or incomplete content** | **9** | 3 stubs `<150w` + 6 docs containing `[VERIFY WITH USER]` placeholders |

---

## 2. All Conflicts Found & Resolved Between Status Documents

| File Inspected | Contradiction Found (Pre-Phase 1) | Evidence | Resolution Applied |
| :--- | :--- | :--- | :--- |
| `CURRENT-STATE-AUDIT.md` | Claimed **"36 docs across 17/26 modules"** and claimed L0/L1, course experience, interactive learning, and provenance were **missing** | Lines 14–23 of prior `CURRENT-STATE-AUDIT.md` vs actual `31` module folders & `83` docs | Rewritten as reconciled baseline synced to `v3.0.0` manifest |
| `CONTENT-GAP-ANALYSIS.md` | Claimed **"28 module folders"**; omitted Modules `22`, `23`, `24` & Labs `04–07`; claimed L0–L2 scenarios were missing | Lines 5, 13 of prior `CONTENT-GAP-ANALYSIS.md` vs `SIMULATOR_QUESTIONS` (`beg-01`, `beg-02`) | Updated to `31` modules, new `22.6–22.8` lessons, stubs `<150w`, and remaining policy/lab gaps |
| `CONTENT-STATUS.md` | Inflated **`Complete: 18`** by counting **14 governance/audit documents** alongside technical lessons | Prior `CONTENT-STATUS.md` lines 21, 61, 68–81 (`governance` had `14` Complete vs `2` technical Complete) | Generator upgraded to `v3.0.0`: separates `totalLearningDocs (67)` from `totalGovernanceDocs (16)` and adds 6-class taxonomy |
| `scripts/generate-content-index.mjs` | Auto-generated `study-notes/02-interview-questions-and-answers.md` falsely claimed scenarios only covered `4–5 yrs` to `Architect` | Line 411 hardcoded string | Now dynamically reads actual levels from `SIMULATOR_QUESTIONS` |
| `README.md` | Told users to click **"Prep Hub"** in top navigation bar (legacy UI no longer rendered) | Prior `README.md` line 17 vs `src/App.tsx` 14-item sidebar | Updated with current routes, `VITE_BASE_PATH` build, and Phase 1 links |
| `FINAL-ARCHITECTURE.md` | Claimed **"12 top-level destinations"** and **"15 Career Paths"** | Prior lines 24–25 vs `src/App.tsx` (**14** sidebar routes) and `CAREER_TRACKS` (**6** tracks in `universityCatalog.ts`) | Reconciled to exact verified code counts |
| `FEATURE-STATUS.md` | Mixed "Code-Verified" without clarifying **"Not Runtime-Tested"**; missed 2 source bugs found in Phase 1 | Audit of `GlobalSearchModal.tsx:98` & `ProgressView.tsx:46` | Updated with explicit Verification Legend and Phase 1 bug fixes |
| `interview-preparation/README.md` | Did not link newly added `22.6`, `22.7`, `22.8` memory-leak lessons | Checked during Phase 1 | Updated in this turn (linked below in backlog/status) |

---

## 3. Complete 6-Category Document Classification Audit

Derived strictly from `curriculum-manifest.json` (`schemaVersion: "3.0.0"`). Every doc records `lessonId`, `courseId`, `learningLevel`, `prerequisites`, `actualContentFiles`, `contentClass`, `lessonCompletionStatus`, `practicalLabStatus`, `technicalValidationStatus`, and `officialReferences`.

### A. `Complete educational course` (6 docs)
- `22-production-troubleshooting-university/02-docker-and-container-runtimes.md` (1,063w · `Complete`)
- `22-production-troubleshooting-university/03-kubernetes-and-managed-clusters.md` (1,492w · `Complete`)
- `22-production-troubleshooting-university/06-oomkilled-vs-memory-leak-cgroups-and-metrics.md` (1,442w · `Complete` — **added in Phase 1**)
- `22-production-troubleshooting-university/07-runtime-memory-leaks-jvm-nodejs-python.md` (1,092w · `Complete` — **added in Phase 1**)
- `08-devsecops-and-security/README.md` (1,253w · `Needs Hands-On Validation` — full educational structure, companion CI/Kyverno YAML unexecuted)
- `23-policy-and-governance-university/01-governance-model-and-kubernetes-native-controls.md` (1,342w · `Needs Hands-On Validation` — full structure, companion namespace baseline unexecuted)

### B. `Substantive technical guide` (15 docs)
- `00-start-here/Global-Job-Market-Skills.md` (628w · `Partial`)
- `00-start-here/Interview-Preparation-Strategy.md` (545w · `Partial`)
- `00-start-here/Skills-Gap-Analysis.md` (517w · `Partial`)
- `04-kubernetes-and-containers/aks-production-troubleshooting.md` (696w · `Needs Hands-On Validation`)
- `10-api-management-and-microservices/README.md` (868w · `Needs Hands-On Validation`)
- `16-production-troubleshooting/README.md` (1,042w · `Partial` — 0 official URLs)
- `22-production-troubleshooting-university/01-linux-windows-and-networking-failures.md` (1,471w · `Partial` — missing exercises)
- `22-production-troubleshooting-university/04-terraform-cicd-and-gitops-failures.md` (1,136w · `Partial` — missing exercises)
- `22-production-troubleshooting-university/05-data-messaging-iam-and-observability.md` (1,160w · `Partial` — missing exercises)
- `23-policy-and-governance-university/02-admission-opa-gatekeeper-and-kyverno.md` (732w · `Needs Hands-On Validation`)
- `23-policy-and-governance-university/03-cloud-and-iac-policy-as-code.md` (836w · `Needs Hands-On Validation`)
- `23-policy-and-governance-university/04-supply-chain-secrets-cicd-and-rollout.md` (1,049w · `Partial` — missing exercises)
- `24-production-engineering-scenarios/01-k8s-and-platform-incidents.md` (1,688w · `Partial` — 0 code blocks/URLs/exercises)
- `24-production-engineering-scenarios/02-iac-security-data-and-gitops-incidents.md` (1,753w · `Partial` — 0 code blocks/URLs/exercises)
- `level-0-it-fundamentals/01-computers-os-and-apps.md` (502w · `Partial`)

### C. `Placeholder or incomplete content` (9 docs — highest remediation priority!)
- **3 True Technical Stubs (`<150` words):**
  - `06-cicd-engineering/azure-devops-and-gitlab-ci.md` (**110w** · `Partial`)
  - `05-infrastructure-as-code/ansible-fundamentals.md` (**132w** · `Partial`)
  - `04-kubernetes-and-containers/README.md` (**146w** · `Partial`)
- **6 Docs Blocked by `[VERIFY WITH USER]` (plus `_TBD_` rows in `Progress-Tracker.md`):**
  - `00-start-here/Resume-Mapping.md` (1,067w · 15 flags)
  - `00-start-here/Learning-Roadmap.md` (878w · 1 flag)
  - `00-start-here/Progress-Tracker.md` (339w · 2 flags + 4 `_TBD_` mock-interview rows)
  - `00-start-here/README.md` (178w · 1 flag)
  - `17-wipro-project-deep-dive/README.md` (1,228w · 8 flags)
  - `17-wipro-project-deep-dive/war-story-flashcards.md` (766w · 1 flag)

### D. `Lab` (8 docs — all unexecuted locally in Phase 1)
- `labs/01-aks-local-troubleshooting-lab.md` (207w · `Partial`)
- `labs/02-terraform-azure-aks-module-lab.md` (203w · `Needs Hands-On Validation` — cloud cost warning!)
- `labs/03-otel-prometheus-grafana-local-lab.md` (160w · `Partial`)
- `labs/04-k8s-failure-injection-and-debug-lab.md` (299w · `Needs Hands-On Validation`)
- `labs/05-kyverno-and-opa-policy-lab.md` (307w · `Needs Hands-On Validation`)
- `labs/06-local-terraform-opa-policy-lab.md` (274w · `Needs Hands-On Validation`)
- `labs/07-docker-postgres-redis-troubleshooting-lab.md` (287w · `Needs Hands-On Validation`)
- `22-production-troubleshooting-university/08-prometheus-grafana-memory-leak-lab.md` (771w · `Needs Hands-On Validation` — **added in Phase 1**)

### E. `Short reference note` (46 docs)
Includes **17** governance/audit docs (`README.md` 76w, `FINAL-ARCHITECTURE.md` 161w, `PHASE-1-ENGINEERING-AUDIT.md`, `CONTENT-STATUS.md`, etc.), `cheat-sheets/README.md` (44w prose / 8 code blocks), `glossary/README.md` (519w), and **27** concise 160–487w topic guides (see `CONTENT-STATUS.md` for full table).

### F. `Configuration example` (21 files)
All 21 YAML/HCL/Rego/XML/Groovy/Bash/PowerShell/Python companion files listed in `CONTENT-STATUS.md` — **100% marked `Needs Hands-On Validation`**.

---

## 4. Kubernetes Troubleshooting Audit (`OOMKilled` vs. Memory Leak Diagnosis)

### What Existed Before Phase 1
- `04-kubernetes-and-containers/aks-production-troubleshooting.md` (lines 63–75): Covered `OOMKilled` exit code 137 symptom triage (`kubectl describe`, `--previous`, `MaxRAMPercentage=75.0`) — **did NOT cover** memory leak diagnosis, cgroups, container metrics, heap dumps, Node.js, Python, or Prometheus/Grafana forensics.
- `22-production-troubleshooting-university/03-kubernetes-and-managed-clusters.md` (lines 23–81): Grouped memory leaks, OOMKilled, CPU throttling, and CrashLoopBackOff into **one combined ~60-line section** — briefly mentioned `jcmd`, `working_set_bytes`, and CFS throttling, **lacked** cgroups v1/v2 `memory.stat` breakdown, Node.js/Python profiling, heap dump safety procedures, `dmesg` constraint interpretation, and Grafana panel/alert rule specs.

### Missing Lessons Added in Phase 1 (`interview-preparation/22-production-troubleshooting-university/`)
1. **`06-oomkilled-vs-memory-leak-cgroups-and-metrics.md`** — Structural distinction (`OOMKilled` event vs. leak diagnosis), cgroups v1 vs. v2 (`memory.max`, `memory.current`, `memory.stat` anon/file/shmem/slab/sock), `CONSTRAINT_MEMCG` vs `CONSTRAINT_NONE` `dmesg`, `usage_bytes` vs `working_set_bytes` vs `rss` vs `cache`, cache warmup/lazy GC/fragmentation/tmpfs impostors, PromQL slope & OOM ETA queries, and exercises.
2. **`07-runtime-memory-leaks-jvm-nodejs-python.md`** — Safe live-pod Service-label isolation + heap dump secret hygiene; **JVM** (`MaxRAMPercentage`, `jstat -gcutil`, `GC.class_histogram`, `VM.native_memory`, `GC.heap_dump`, JFR, Eclipse MAT); **Node.js** (`--max-old-space-size`, `--heapsnapshot-signal=SIGUSR2`, Chrome DevTools 3-snapshot diff, `external`/`arrayBuffers`); **Python** (`tracemalloc`, `memray --native`, `MALLOC_ARENA_MAX`, FastAPI/ML leaks).
3. **`08-prometheus-grafana-memory-leak-lab.md`** — 5 memory graph shapes, complete `PrometheusRule` YAML (`deriv` + `predict_linear` + `OOMKilled`), 6-panel Grafana forensics dashboard layout, and `promtool check rules` self-check (**honestly flagged `Needs Hands-On Validation`**).

---

## 5. Policy Engineering Audit (All 12 Required Domains)

| Policy Domain | Docs & Config Files Present | What Is Missing (Practical Lab / Depth Gap) |
| :--- | :--- | :--- |
| **1. PSA / PSS** | `23.1`, `k8s-zero-trust-namespace-baseline.yaml`, `labs/05` | Lab 05 tests `restricted` vs non-root, **missing `baseline` comparison & `AdmissionConfiguration` exemption walkthrough** |
| **2. RBAC** | `23.1` (1 Role/RoleBinding example) | **No standalone practical lab** (`kubectl auth can-i` positive/negative test matrix, ClusterRole privilege-escalation trap, `ServiceAccount` token projection check) |
| **3. ResourceQuota** | `23.1`, `k8s-zero-trust-namespace-baseline.yaml` | **No dedicated lab** demonstrating quota failure on ReplicaSet when pods omit limits |
| **4. LimitRange** | `23.1`, `k8s-zero-trust-namespace-baseline.yaml` | **No dedicated lab** verifying default injection & `maxLimitRequestRatio` rejection |
| **5. NetworkPolicy** | `23.1`, `k8s-zero-trust-namespace-baseline.yaml`, optional challenge in `labs/04` | **No standalone CNI lab** (kind + Cilium/Calico installing default-deny, failing DNS without port 53, YAML AND-vs-OR bug demo) |
| **6. Kyverno** | `23.2`, `23.4`, `08/kyverno-verify-images.yaml`, `23/kyverno-disallow-latest-and-root.yaml`, `labs/05` | Covers `validate` & conceptual `verifyImages`; **missing runnable `mutate`, `generate` (auto-namespace baseline), `PolicyException`, and `kyverno test` fixture files** |
| **7. OPA Gatekeeper** | `23.2`, `23/gatekeeper-required-labels.yaml` | **Zero hands-on lab** actually deploying Gatekeeper on `kind`, checking `ConstraintTemplate` errors, running `gator verify`, or demonstrating `audit` `.status.violations` |
| **8. Rego** | `23.2` (1 snippet), `23/terraform-deny-public-storage.rego` | **Missing dedicated Rego v1 learning lesson & `opa test` `_test.rego` unit-test suite** (syntax, comprehensions, `some`, `contains`, `after_unknown` pitfalls) |
| **9. Azure Policy** | `23.3` (1 custom JSON snippet) | **Missing AKS built-in initiative walkthrough, `DeployIfNotExists` Remediation Task JSON, Exemption YAML, and Azure CLI `--what-if`/evaluation guide** |
| **10. AWS SCP** | `23.3` (1 multi-statement JSON snippet) | **Missing OU inheritance lab walkthrough, IAM Access Analyzer / CloudTrail `AccessDenied` verification, and tag-condition exception example** |
| **11. GCP Org Policies** | `23.3` (5-line YAML snippet — **weakest policy domain!**) | **Missing deep lesson**: boolean vs list constraints, `dryRunSpec`, Resource Manager Tag conditional exceptions, and VPC Service Controls boundary contrast |
| **12. Terraform Policy-as-Code** | `23.3`, `23/terraform-deny-public-storage.rego`, `labs/06` | `labs/06` tests Trivy + Conftest with hand-written JSON fixtures; **missing real `terraform init -backend=false` plan + `opa test` unit tests + Checkov comparison fixture + destroy-protection rule** |

---

## 6. Interactive Features Verification Matrix

| Feature | Source File(s) | Verification Level | Notes / Evidence |
| :--- | :--- | :--- | :--- |
| Hash Routing & Aliases | `src/portal/router.ts`, `src/App.tsx` | **Code-Verified** | 14 primary routes + `settings`, `resume`, 4 aliases (`dashboard→home`, `learn→courses`, `practice→interview`, `revision→progress`). Not browser-clicked in Phase 1. |
| Manifest & Index Loading | `src/portal/contentLoader.ts` | **Build-Tested** | Generated files exist & parse cleanly; `VITE_BASE_PATH` build succeeded. |
| Study Notes Reader & Highlighters | `src/portal/views/LearnView.tsx`, `src/portal/components/RichMarkdownViewer.tsx` | **Code-Verified** | Registers `py`, `rego`, `xml`, `groovy`, `powershell`, `ps1` + relative `.md` SPA link resolution + lazy Mermaid. Not browser-rendered in Phase 1. |
| Global Search (`⌘K`) | `src/portal/components/GlobalSearchModal.tsx` | **Code-Verified + Bug Fixed** | **Phase 1 Bug Fixed:** `Beginner (L0–L2)` questions previously mapped to `'Senior'` in difficulty dropdown — now correctly map to `'Beginner'`. Known gap: modal lacks keyboard focus trap. |
| Progress Storage & Import/Export | `src/portal/storage.ts`, `src/portal/views/ProgressView.tsx`, `src/portal/views/SettingsView.tsx` | **Code-Verified + Fixed** | Preserves `devops-prep-portal-progress-v1`; `parseImportedProgress()` validates objects & recognized keys. **Phase 1 Fix:** `ProgressView` denominator now counts **67 learning docs** (excluding 16 governance/audit files). |
| Revision & Bookmarks | `src/portal/views/RevisionView.tsx`, `src/App.tsx:606` | **Code-Verified** | Mounted inside **My Progress → Revision & Bookmarks** tab. Not browser-clicked in Phase 1. |
| Interview Simulator & Quizzes | `src/portal/views/PracticeView.tsx` | **Code-Verified** | 16 scenarios + 22 quizzes with attempt-before-reveal & self-rubric. |
| Interactive Visualizers | `src/portal/components/InteractiveVisualizers.tsx` | **Code-Verified** | Request/OSI, Docker layer cache, GitOps loop inside `LabsView.tsx`. |
| Resume & Portfolio Projects | `src/portal/views/ProjectsView.tsx`, `src/portal/views/ResumePortalView.tsx` | **Code-Verified** | PDF asset preserved at `/public/assets/aistudio/Sai_Pogiri_DevOps_Resume_31e6089a.pdf`. |
| PWA & Offline Build | `vite.config.ts` | **Build-Tested (Not Offline-Tested)** | `dist/sw.js` generated; **gap:** `manifest.json` & `search-index.json` are runtime-cached only, not precached; `offline.html` not wired as `navigateFallback`. |
| Orphaned Legacy Files | `src/portal/views/DashboardView.tsx`, `src/components/*`, `src/data/kbCatalog.ts` | **Preserved** | Retained on disk untouched; not routed in `src/App.tsx`. |

---

## 7. Prioritized Implementation Backlog (For Phase 2 — Waiting for User Go-Ahead)

### P0 — Critical Truthfulness & Broken Gaps
1. **Resolve `[VERIFY WITH USER]` placeholders** across 6 docs (`00-start-here/` 4 docs + `17-wipro-project-deep-dive/` 2 docs) with owner input.
2. **Expand the 3 `<150w` technical stubs** into full guides with exercises, troubleshooting, and official URLs:
   - `06-cicd-engineering/azure-devops-and-gitlab-ci.md` (110w)
   - `05-infrastructure-as-code/ansible-fundamentals.md` (132w)
   - `04-kubernetes-and-containers/README.md` (146w)
3. **Add exercises & official refs** to existing high-value guides currently held at `Partial` (`16-production-troubleshooting/README.md`, `22.1`, `22.4`, `22.5`, `23.4`, `24.1`, `24.2`).

### P1 — Practical Policy Engineering Labs (Closing All 12 Domain Gaps)
4. **Create `labs/08-k8s-rbac-quota-limitrange-networkpolicy-lab.md`** (kind + Cilium/Calico: `auth can-i` matrix, Quota failure, LimitRange ratio reject, NetworkPolicy DNS break/fix & AND-vs-OR bug).
5. **Create `labs/09-opa-gatekeeper-and-rego-testing-lab.md`** (install Gatekeeper on `kind`, `ConstraintTemplate` audit violations, `gator verify`, plus dedicated **Rego v1 + `opa test` `_test.rego` unit-test lesson**).
6. **Create `23-policy-and-governance-university/05-cloud-governance-deep-dive-gcp-azure-aws.md`** (expand **GCP Organization Policies** with `dryRunSpec`/tags, **Azure Policy** `DeployIfNotExists` remediation & exemption JSON, **AWS SCP** OU inheritance + CloudTrail audit).
7. **Expand Kyverno & Terraform PaC examples** (`mutate`/`generate`/`PolicyException` + `kyverno test` fixtures; Terraform `opa test` destroy-protection rule + Checkov comparison).

### P2 — Core Curriculum Depth (`Short reference note` → `Complete educational course`)
8. Expand **L0–L1 Beginner foundations** (`01-linux-and-os/README.md`, `12-programming-and-automation/README.md`, `level-0-it-fundamentals/02–03`, `level-1-foundations/01–03`).
9. Expand **L3–L6 summaries** (`07-gitops-and-argocd/README.md`, `09-identity-and-access-management/README.md`, `11-sre-and-observability/README.md`, `13-ai-platform-genai-mlops/README.md`, `14-aws-and-gcp-platforms/README.md`, `21-career-growth-and-future-tech/README.md`).

### P3 — Runtime QA, PWA Hardening & Cleanup
10. **Runtime-verify in real desktop + Android mobile browsers:** offline reload, PWA install prompt, Mermaid rendering, relative `.md` links, `⌘K` search Beginner filter, and mobile PDF Open/Download fallback.
11. **PWA hardening:** precache `manifest.json` & `search-index.json` or explicitly test offline cold-load fallback; add keyboard focus trap to `GlobalSearchModal.tsx`.
12. **Execute live sandbox validation** on all 8 labs and 21 companion configs (`kind`, `conftest`, `trivy`, `promtool`, `docker compose`) and record verified tool versions + real outputs.

---

## 8. Phase 2 Completion Addendum (2026-12-29)

Following owner confirmation (*keep all existing content, portfolio, resume, and `[VERIFY WITH USER]` flags intact for personal learning*), the P0–P3 engineering backlog above was executed:

- **Before → After (`curriculum-manifest.json` v3.0.0):**
  - Indexed Markdown docs: `84 (67 learning + 17 governance)` → **`88 (71 learning + 17 governance)`**
  - Executable configs/scripts: `21` → **`23`** (added `terraform-deny-public-storage_test.rego` and `kyverno-generate-namespace-baseline.yaml`)
  - `Complete educational course`: `6` → **`12`**
  - `Substantive technical guide`: `15` → **`20`**
  - `Short reference note`: `46` → **`40`**
  - `Lab`: `8` → **`10`** (added `labs/08-k8s-rbac-quota-limitrange-networkpolicy-lab.md` and `labs/09-opa-gatekeeper-and-rego-testing-lab.md`)
  - `Placeholder or incomplete content`: `9` → **`6`** (all 3 `<150w` stubs expanded; only the 6 `[VERIFY WITH USER]` owner-review docs remain)
  - Learning quality `Complete`: `6` → **`20`** · `Partial`: `41` → **`26`** · `Needs Review`: `6` → **`6`** · `Needs Hands-On Validation`: `14` → **`19`**
- **P0 Completed:** Expanded all 3 `<150w` stubs (`04-kubernetes-and-containers/README.md`, `05-infrastructure-as-code/ansible-fundamentals.md`, `06-cicd-engineering/azure-devops-and-gitlab-ci.md`) and appended exercises/official refs/diagnostic commands to `16`, `22.1`, `22.4`, `22.5`, `23.4`, `24.1`, and `24.2`.
- **P1 Completed:** Added `labs/08`, `labs/09`, `23.5` (GCP Org Policies/Azure Policy/AWS SCP deep dive), `23.6` (Rego v1 & Kyverno advanced patterns), `terraform-deny-public-storage_test.rego`, and `kyverno-generate-namespace-baseline.yaml`.
- **P2 Completed:** Deepened 8 core L1–L6 overview READMEs (`01-linux-and-os`, `12-programming-and-automation`, `07-gitops-and-argocd`, `09-identity-and-access-management`, `11-sre-and-observability`, `13-ai-platform-genai-mlops`, `14-aws-and-gcp-platforms`, `21-career-growth-and-future-tech`).
- **P3 Hardening Completed:** Added `content/manifest.json` and `content/search-index.json` to Workbox precache (`vite.config.ts`), added keyboard `Tab`/`Shift+Tab` focus trap and focus restoration to `GlobalSearchModal.tsx`, and registered Labs `08–09` and Policy `05–06` in `scripts/generate-content-index.mjs` + `interview-preparation/README.md`.
- **Still Honest / Pending Manual Actions:** All 23 companion configs & 10 lab playbooks remain `Needs Hands-On Validation` until run in a local sandbox (`kind`, `opa test`, `conftest`, `trivy`, `promtool`). All 6 `[VERIFY WITH USER]` docs remain preserved pending owner confirmation. Live desktop/mobile browser runtime & offline cold-load QA were not executed in this build environment.
